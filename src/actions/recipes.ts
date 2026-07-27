"use server";

import { Prisma } from "@/generated/prisma/client";
import { WorkspaceRole } from "@/generated/prisma/enums";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/permissions";
import { computeRecipeCostById } from "@/lib/recipe-cost.server";
import { workspaceClient } from "@/lib/safe-action";
import { createRecipeSchema } from "@/schemas/recipes";

export const createRecipe = workspaceClient
  .inputSchema(createRecipeSchema)
  .action(
    async ({
      parsedInput: { workspaceSlug: _slug, ...data },
      ctx: { workspace, role },
    }) => {
      requireRole(role, [WorkspaceRole.OWNER]);

      try {
        const newRecipe = await db.$transaction(async tx => {
          // 1. Create the recipe (and its items/consumables) with no cost yet —
          //    the row must exist before computeRecipeCostById can read it.
          const created = await tx.recipe.create({
            data: {
              workspaceId: workspace.id,
              name: data.name,
              description: data.description,
              kind: data.kind,
              type: data.type,
              imageUrl: undefined, // TODO:
              yieldQty: data.yieldQty,
              yieldUnit: data.yieldUnit,
              qFactorPct: data.qFactorPct,
              items: {
                create: data.items.map(item =>
                  item.kind === "ingredient"
                    ? {
                        childIngredientId: item.childIngredientId,
                        quantity: item.quantity,
                        unit: item.unit,
                        note: item.note,
                      }
                    : {
                        childRecipeId: item.childRecipeId,
                        quantity: item.quantity,
                        unit: item.unit,
                        note: item.note,
                      },
                ),
              },
              consumables: {
                create: (data.consumables ?? []).map(
                  ({ consumableId, quantity }) => ({
                    consumableId,
                    quantity,
                  }),
                ),
              },
            },
            select: { id: true },
          });

          // 2. Compute cost inside the same tx so the read sees the just-created
          //    recipe. If this throws (bad unit / cycle / orphan ref), the whole
          //    tx rolls back and no half-built recipe is left behind.
          const cachedCost = await computeRecipeCostById(
            workspace.id,
            created.id,
            { client: tx },
          );

          // 3. Persist the computed cost.
          return tx.recipe.update({
            where: { id: created.id },
            data: { cachedCost, cachedCostAt: new Date() },
            select: { id: true, name: true, cachedCost: true },
          });
        });

        // revalidatePath(`/${workspace.slug}/recipes`);
        return {
          ...newRecipe,
          cachedCost: newRecipe.cachedCost?.toNumber() ?? null,
        };
      } catch (err) {
        if (
          err instanceof Prisma.PrismaClientKnownRequestError &&
          err.code === "P2002"
        ) {
          throw new Error("A recipe with this name already exists.");
        }
        throw err;
      }
    },
  );
