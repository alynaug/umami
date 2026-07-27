"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import type { ConsumablesPage } from "@/data/consumables";

const PAGE_SIZE = 20;

export type ConsumableFilter = {
  q?: string;
};

async function fetchConsumables(
  slug: string,
  cursor: string | null,
  filter: ConsumableFilter,
): Promise<ConsumablesPage> {
  const params = new URLSearchParams({ limit: String(PAGE_SIZE) });
  if (cursor) params.set("cursor", cursor);
  if (filter.q) params.set("q", filter.q);

  const res = await fetch(
    `/api/workspaces/${slug}/consumables?${params.toString()}`,
  );
  if (!res.ok) throw new Error("Failed to load consumables");
  return res.json();
}

export function useConsumablesQuery(
  slug: string,
  cursor: string | null,
  filter: ConsumableFilter,
) {
  return useQuery({
    queryKey: ["consumables", slug, cursor, filter],
    queryFn: () => fetchConsumables(slug, cursor, filter),
    placeholderData: keepPreviousData,
  });
}
