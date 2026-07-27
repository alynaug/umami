import { CookingPot } from "lucide-react";

import { getRecipes } from "@/data/recipes";
import { requireWorkspaceMembership } from "@/lib/auth";

import { Toolbar } from "./_components/toolbar";

const RecipePage = async ({ params }: { params: Promise<{ w: string }> }) => {
  const { w } = await params;
  const { workspace } = await requireWorkspaceMembership(w);
  const recipes = await getRecipes(workspace.id);

  return (
    <main className="container-page space-y-4">
      <Toolbar slug={w} />

      {recipes.items.length === 0 ? (
        <div className="border border-dashed rounded-xl p-4 min-h-60 flex flex-col items-center justify-center gap-6">
          <div className="border rounded-lg size-10 flex justify-center items-center">
            <CookingPot className="size-5" />
          </div>
          <div>
            <div className="text-center font-bold text-lg">
              No created recipes
            </div>
            <div className="text-center text-muted-foreground text-sm max-w-sm">
              You have&apos;t created any recipes yet. Start creating now!
            </div>
          </div>
        </div>
      ) : (
        <div>{recipes.items.length} recipes</div>
      )}
    </main>
  );
};

export default RecipePage;
