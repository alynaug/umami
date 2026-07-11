import { db } from '@/lib/db';

export const getRecipes = async (workspaceId: string) => {
  return await db.recipe.findMany({ where: { workspaceId } });
};

export type Recipes = Awaited<ReturnType<typeof getRecipes>>;
export type Recipe = Recipes[number];
