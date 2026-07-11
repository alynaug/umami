import { db } from '@/lib/db';

export const getIngredients = async (workspaceId: string) => {
  return await db.ingredient.findMany({ where: { workspaceId } });
};

export type Ingredients = Awaited<ReturnType<typeof getIngredients>>;
export type Ingredient = Ingredients[number];
