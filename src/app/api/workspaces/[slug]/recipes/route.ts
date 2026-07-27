import { type NextRequest, NextResponse } from "next/server";
import z from "zod";

import { getRecipes } from "@/data/recipes";
import { RecipeKind } from "@/generated/prisma/enums";
import { requireWorkspaceMembership } from "@/lib/auth";

const querySchema = z.object({
  q: z.string().trim().max(120).optional(),
  kind: z.enum(RecipeKind).optional(),
  excludeId: z.string().min(1).optional(),
  cursor: z.string().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const { workspace } = await requireWorkspaceMembership(slug);

  const parsed = querySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams),
  );
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid query", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const page = await getRecipes(workspace.id, parsed.data);
  return NextResponse.json(page);
}
