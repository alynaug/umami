import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { IngredientUnit, RecipeYieldUnit } from "@/generated/prisma/enums";
import { db } from "@/lib/db";
import {
  calculateChildRecipeCost,
  calculateConsumableCost,
  calculateIngredientCost,
} from "@/lib/recipe-cost";

type PrismaClientLike = PrismaClient | Prisma.TransactionClient;

type ComputeCostOptions = {
  ancestors?: ReadonlySet<string>;
  memo?: Map<string, Promise<number>>;
  client?: PrismaClientLike;
};

export const computeRecipeCostById = async (
  workspaceId: string,
  recipeId: string,
  opts: ComputeCostOptions = {},
): Promise<number> => {
  const {
    ancestors = new Set<string>(),
    memo = new Map<string, Promise<number>>(),
    client = db,
  } = opts;

  if (ancestors.has(recipeId)) {
    throw new Error(
      `Circular dependency detected while computing cost for recipe ${recipeId}`,
    );
  }
  // Immutable ancestor chain — a fresh Set per recursion means parallel siblings
  // can't false-positive on diamond dependencies (same sub-recipe used twice).
  const chain = new Set(ancestors).add(recipeId);

  const recipe = await client.recipe.findUnique({
    where: { workspaceId, id: recipeId },
    select: {
      qFactorPct: true,
      items: {
        select: {
          quantity: true,
          unit: true,
          ingredient: { include: { measurements: true } },
          recipe: {
            select: {
              id: true,
              name: true,
              yieldQty: true,
              yieldUnit: true,
              cachedCost: true,
            },
          },
        },
      },
      consumables: {
        select: {
          quantity: true,
          consumable: { select: { purchasePrice: true, purchaseQty: true } },
        },
      },
    },
  });

  if (!recipe) throw new Error(`Recipe ${recipeId} not found`);

  /*
  Async memoization: sibling branches that resolve the
  same sub-recipe share the in-flight promise instead of recomputing — one DB
  fetch, one compute, one self-heal write per unique subId per invocation.
  Cycle check runs first so a bad memo hit can't deadlock a real cycle.
  */
  const resolveSubCost = (subId: string): Promise<number> => {
    if (chain.has(subId)) {
      throw new Error(
        `Circular dependency detected while computing cost for recipe ${subId}`,
      );
    }
    const existing = memo.get(subId);
    if (existing) return existing;

    const promise = (async () => {
      const cost = await computeRecipeCostById(workspaceId, subId, {
        ancestors: chain,
        memo,
        client,
      });
      // Self-heal: persist so future top-level calls skip the recursion.
      await client.recipe.update({
        where: { id: subId, workspaceId },
        data: { cachedCost: cost, cachedCostAt: new Date() },
      });
      return cost;
    })();

    memo.set(subId, promise);
    return promise;
  };

  const itemCosts = await Promise.all(
    recipe.items.map(async item => {
      if (item.ingredient) {
        return calculateIngredientCost(
          {
            name: item.ingredient.name,
            baseUnit: item.ingredient.baseUnit,
            purchaseQty: item.ingredient.purchaseQty,
            purchasePrice: item.ingredient.purchasePrice.toNumber(),
            wastePct: item.ingredient.wastePct,
            measurements: item.ingredient.measurements,
          },
          { quantity: item.quantity, unit: item.unit as IngredientUnit },
        );
      }
      if (item.recipe) {
        const sub = item.recipe;
        const cachedCost =
          sub.cachedCost !== null
            ? sub.cachedCost.toNumber()
            : await resolveSubCost(sub.id);
        return calculateChildRecipeCost({
          kind: "childRecipe",
          name: sub.name,
          yieldQty: sub.yieldQty,
          yieldUnit: sub.yieldUnit,
          cachedCost,
          childRecipeId: sub.id,
          quantity: item.quantity,
          unit: item.unit as RecipeYieldUnit,
        });
      }
      return 0;
    }),
  );

  const itemsCost = itemCosts.reduce((acc, c) => acc + c, 0);

  const consumablesCost = recipe.consumables.reduce(
    (acc, c) =>
      acc +
      calculateConsumableCost(
        {
          purchasePrice: c.consumable.purchasePrice.toNumber(),
          purchaseQty: c.consumable.purchaseQty,
        },
        { quantity: c.quantity },
      ),
    0,
  );

  return (itemsCost + consumablesCost) * (1 + (recipe.qFactorPct ?? 0));
};
