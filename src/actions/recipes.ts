"use server";

import { Prisma } from "@/generated/prisma/client";
import { WorkspaceRole } from "@/generated/prisma/enums";
// import { db } from "@/lib/db";
import { requireRole } from "@/lib/permissions";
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
        console.log({ data, workspace });
        // const ingredient = await db.ingredient.create({
        //   data: { ...data, workspaceId: workspace.id },
        // });
        // revalidatePath(`/${workspace.slug}/ingredients`);
        // return {
        //   ...ingredient,
        //   purchasePrice: ingredient.purchasePrice.toString(),
        // };
      } catch (err) {
        if (
          err instanceof Prisma.PrismaClientKnownRequestError &&
          err.code === "P2002"
        ) {
          throw new Error(
            "An ingredient with this name or code already exists.",
          );
        }
        throw err;
      }
    },
  );
