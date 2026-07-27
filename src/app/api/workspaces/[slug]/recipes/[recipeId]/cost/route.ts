import { type NextRequest, NextResponse } from "next/server";

import { computeRecipeCostById } from "@/lib/recipe-cost.server";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string; recipeId: string }> },
) {
  const { recipeId } = await params;

  try {
    const cost = await computeRecipeCostById(
      "cmrg5oi5n0000ck8o5y3jyaj4",
      recipeId,
    );
    return NextResponse.json({ recipeId, cost });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 },
    );
  }
}
