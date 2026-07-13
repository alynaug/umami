import { IngredientCategory } from '@/generated/prisma/enums';
import { db } from '@/lib/db';

// `q` matches name or supplier code (case-insensitive substring).
// `category` is an exact match against the IngredientCategory enum.
export const getIngredients = async (
  workspaceId: string,
  { q, category }: { q?: string; category?: IngredientCategory } = {},
) => {
  const rows = await db.ingredient.findMany({
    where: {
      workspaceId,
      ...(category && { category }),
      ...(q && {
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { code: { contains: q, mode: 'insensitive' } },
        ],
      }),
    },
    include: {
      _count: { select: { recipeItems: true } },
    },
    orderBy: { name: 'asc' },
  });

  return rows.map(({ _count, ...row }) => ({
    ...row,
    purchasePrice: row.purchasePrice.toNumber(),
    recipeCount: _count.recipeItems,
  }));
};

export type Ingredients = Awaited<ReturnType<typeof getIngredients>>;
export type Ingredient = Ingredients[number];
