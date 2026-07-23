import { db } from "@/lib/db";

// `q` matches name or code (case-insensitive substring).
// When `limit` is set, returns a cursor-paginated page; otherwise returns all matches.
export const getConsumables = async (
  workspaceId: string,
  { q, cursor, limit }: { q?: string; cursor?: string; limit?: number } = {},
) => {
  const rows = await db.consumable.findMany({
    where: {
      workspaceId,
      ...(q && {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { code: { contains: q, mode: "insensitive" } },
        ],
      }),
    },
    include: {
      _count: { select: { recipeConsumables: true } },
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
    recipeCount: _count.recipeConsumables,
  }));

  return {
    items,
    nextCursor: hasMore ? items[items.length - 1].id : null,
  };
};

export type ConsumablesPage = Awaited<ReturnType<typeof getConsumables>>;
export type Consumable = ConsumablesPage["items"][number];
