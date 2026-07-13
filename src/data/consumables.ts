import { db } from '@/lib/db';

export const getConsumables = async (
  workspaceId: string,
  { q }: { q?: string },
) => {
  const rows = await db.consumable.findMany({
    where: {
      workspaceId,
      ...(q && {
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { code: { contains: q, mode: 'insensitive' } },
        ],
      }),
    },
    include: {
      _count: { select: { recipeConsumables: true } },
    },
    orderBy: { name: 'asc' },
  });

  return rows.map(({ _count, ...row }) => ({
    ...row,
    purchasePrice: row.purchasePrice.toNumber(),
    recipeCount: _count.recipeConsumables,
  }));
};

export type Consumables = Awaited<ReturnType<typeof getConsumables>>;
export type Consumable = Consumables[number];
