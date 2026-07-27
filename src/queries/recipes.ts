"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import type { RecipesPage } from "@/data/recipes";
import type { RecipeKind } from "@/generated/prisma/enums";

const PAGE_SIZE = 20;

export type RecipeFilter = {
  q?: string;
  kind?: RecipeKind;
  excludeId?: string;
};

async function fetchRecipes(
  slug: string,
  cursor: string | null,
  filter: RecipeFilter,
): Promise<RecipesPage> {
  const params = new URLSearchParams({ limit: String(PAGE_SIZE) });
  if (cursor) params.set("cursor", cursor);
  if (filter.q) params.set("q", filter.q);
  if (filter.kind) params.set("kind", filter.kind);
  if (filter.excludeId) params.set("excludeId", filter.excludeId);

  const res = await fetch(
    `/api/workspaces/${slug}/recipes?${params.toString()}`,
  );
  if (!res.ok) throw new Error("Failed to load recipes");
  return res.json();
}

export function useRecipesQuery(
  slug: string,
  cursor: string | null,
  filter: RecipeFilter,
) {
  return useQuery({
    queryKey: ["recipes", slug, cursor, filter],
    queryFn: () => fetchRecipes(slug, cursor, filter),
    placeholderData: keepPreviousData,
  });
}
