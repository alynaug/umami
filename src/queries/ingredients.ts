"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import type { IngredientsPage } from "@/data/ingredients";
import type { IngredientCategory } from "@/generated/prisma/enums";

const PAGE_SIZE = 20;

export type IngredientFilter = {
  q?: string;
  category?: IngredientCategory;
};

async function fetchIngredients(
  slug: string,
  cursor: string | null,
  filter: IngredientFilter,
): Promise<IngredientsPage> {
  const params = new URLSearchParams({ limit: String(PAGE_SIZE) });
  if (cursor) params.set("cursor", cursor);
  if (filter.q) params.set("q", filter.q);
  if (filter.category) params.set("category", filter.category);

  const res = await fetch(
    `/api/workspaces/${slug}/ingredients?${params.toString()}`,
  );
  if (!res.ok) throw new Error("Failed to load ingredients");
  return res.json();
}

export function useIngredientsQuery(
  slug: string,
  cursor: string | null,
  filter: IngredientFilter,
) {
  return useQuery({
    queryKey: ["ingredients", slug, cursor, filter],
    queryFn: () => fetchIngredients(slug, cursor, filter),
    placeholderData: keepPreviousData,
  });
}
