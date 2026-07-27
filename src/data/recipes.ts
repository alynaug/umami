import { RecipeKind } from "@/generated/prisma/enums";
import { db } from "@/lib/db";

// `q` matches name (case-insensitive substring).
// `kind` is an exact match against the RecipeKind enum.
// `excludeId` skips a specific recipe (used to prevent picking self as a child).
// When `limit` is set, returns a cursor-paginated page; otherwise returns all matches.
export const getRecipes = async (
  workspaceId: string,
  {
    q,
    kind,
    excludeId,
    cursor,
    limit,
  }: {
    q?: string;
    kind?: RecipeKind;
    excludeId?: string;
    cursor?: string;
    limit?: number;
  } = {},
) => {
  const rows = await db.recipe.findMany({
    where: {
      workspaceId,
      ...(kind && { kind }),
      ...(excludeId && { id: { not: excludeId } }),
      ...(q && { name: { contains: q, mode: "insensitive" } }),
    },
    orderBy: [{ name: "asc" }, { id: "asc" }],
    ...(limit && { take: limit + 1 }),
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
  });

  const hasMore = limit ? rows.length > limit : false;
  const page = hasMore ? rows.slice(0, limit) : rows;

  const items = page.map(row => ({
    ...row,
    cachedCost: row.cachedCost ? row.cachedCost.toNumber() : null,
  }));

  return {
    items,
    nextCursor: hasMore ? items[items.length - 1].id : null,
  };
};

export type RecipesPage = Awaited<ReturnType<typeof getRecipes>>;
export type Recipe = RecipesPage["items"][number];
