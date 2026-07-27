"use client";

import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useHookFormAction } from "@next-safe-action/adapter-react-hook-form/hooks";
import { CookingPot } from "lucide-react";
import { FormProvider } from "react-hook-form";

import { createRecipe } from "@/actions/recipes";
import { Button } from "@/components/ui/button";
import {
  RecipeKind,
  RecipeType,
  RecipeYieldUnit,
} from "@/generated/prisma/enums";
import { useWorkspace } from "@/providers/workspace-provider";
import { createRecipeSchema } from "@/schemas/recipes";

import BasicInfo from "./basic-info";
import ConsumableItems from "./consumable-items";
import { CostBreakdown } from "./cost-breakdown";
import RecipeItems from "./recipe-items";

const RecipeForm = () => {
  const { workspace } = useWorkspace();

  const { form, handleSubmitWithAction } = useHookFormAction(
    createRecipe,
    standardSchemaResolver(createRecipeSchema),
    {
      formProps: {
        defaultValues: {
          workspaceSlug: workspace.slug,
          name: "",
          description: "",
          kind: RecipeKind.DISH,
          type: RecipeType.APPETIZERS,
          yieldQty: 1,
          yieldUnit: RecipeYieldUnit.SERVING,

          qFactorPct: workspace.defaultQFactorPct,

          items: [],
          consumables: [],
        },
      },
    },
  );

  const { isValid, isLoading } = form.formState;

  return (
    <FormProvider {...form}>
      <form
        id="create-recipe-form"
        onSubmit={handleSubmitWithAction}
        className="space-y-6"
      >
        <BasicInfo />
        <RecipeItems />
        <ConsumableItems />
        <CostBreakdown />
        <div className="flex items-center justify-end gap-2">
          <Button
            type="submit"
            className="group cursor-pointer"
            disabled={!isValid || isLoading}
          >
            <CookingPot className="group-hover:-rotate-12 group-hover:scale-105 transition-transform duration-200 ease-in-out" />
            Create Recipe
          </Button>
        </div>
      </form>
    </FormProvider>
  );
};

export default RecipeForm;
