import { IngredientCategory } from "@/generated/prisma/enums";
import { db } from "@/lib/db";

// `q` matches name or supplier code (case-insensitive substring).
// `category` is an exact match against the IngredientCategory enum.
// When `limit` is set, returns a cursor-paginated page; otherwise returns all matches.
export const getIngredients = async (
  workspaceId: string,
  {
    q,
    category,
    cursor,
    limit,
  }: {
    q?: string;
    category?: IngredientCategory;
    cursor?: string;
    limit?: number;
  } = {},
) => {
  const rows = await db.ingredient.findMany({
    where: {
      workspaceId,
      ...(category && { category }),
      ...(q && {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { code: { contains: q, mode: "insensitive" } },
        ],
      }),
    },
    include: {
      measurements: { select: { id: true, unit: true, factor: true } },
      _count: { select: { recipeItems: true } },
    },
    orderBy: [{ name: "asc" }, { id: "asc" }],
    ...(limit && { take: limit + 1 }),
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
  });

  const hasMore = limit ? rows.length > limit : false;
  const page = hasMore ? rows.slice(0, limit) : rows;

  const items = page.map(({ _count, ...row }) => ({
    ...row,
    purchasePrice: row.purchasePrice.toNumber(),
    recipeCount: _count.recipeItems,
  }));

  return {
    items,
    nextCursor: hasMore ? items[items.length - 1].id : null,
  };
};

export type IngredientsPage = Awaited<ReturnType<typeof getIngredients>>;
export type Ingredient = IngredientsPage["items"][number];
