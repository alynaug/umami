"use client";

import { Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import {
  FieldArrayWithId,
  useFieldArray,
  useFormContext,
} from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCurrencyFormatter } from "@/hooks/use-currency-formatter";
import { INGREDIENT_UNIT_LABEL } from "@/lib/labels/ingredients";
import { RECIPE_YIELD_UNIT } from "@/lib/labels/recipes";
import { calculateRecipeItemCost } from "@/lib/recipe-cost";
import { cn } from "@/lib/utils";
import { useWorkspace } from "@/providers/workspace-provider";
import { RecipeFormValues } from "@/schemas/recipes";

import EditIngredientDialog from "../_components/edit-ingredient-dialog";
import IngredientList from "../_components/ingredient-list";
import { RecipeList } from "../_components/recipe-list";

const GRID_COLS =
  "grid-cols-[minmax(160px,1fr)_80px_80px_80px_minmax(160px,1fr)_80px]";

export type RecipeItemField = FieldArrayWithId<RecipeFormValues, "items", "id">;
export type IngredientField = Extract<RecipeItemField, { kind: "ingredient" }>;

const RecipeItems = () => {
  const [ingredientOpen, setIngredientOpen] = useState(false);

  const { workspace } = useWorkspace();
  const money = useCurrencyFormatter(workspace.locale, workspace.currency);

  const form = useFormContext<RecipeFormValues>();
  const { fields, remove, replace, update } = useFieldArray({
    control: form.control,
    name: "items",
  });

  const yieldQty = form.watch("yieldQty");
  const yieldUnit = form.watch("yieldUnit");

  const { totalCost, hasErrors } = useMemo(() => {
    let total = 0;
    let hasErrors = false;
    for (const field of fields) {
      try {
        total += calculateRecipeItemCost(field);
      } catch {
        hasErrors = true;
      }
    }
    return { totalCost: total, hasErrors };
  }, [fields]);

  const costPerYield =
    yieldQty && yieldQty > 0 ? totalCost / yieldQty : undefined;

  return (
    <div>
      <div className="flex justify-between">
        <div />
        <Sheet open={ingredientOpen} onOpenChange={setIngredientOpen}>
          <SheetTrigger
            render={
              <Button size="sm">
                <Plus /> Add ingredient
              </Button>
            }
          />
          <SheetContent
            className="data-[side=right]:sm:max-w-3xl"
            showCloseButton={false}
          >
            <SheetHeader className="sr-only">
              <SheetTitle>Add ingredient</SheetTitle>
              <SheetDescription>
                Search and select ingredients to add to this recipe.
              </SheetDescription>
            </SheetHeader>
            <Tabs defaultValue="ingredients" className="flex-1">
              <div className="pt-2 px-4">
                <TabsList variant="default" className="w-full">
                  <TabsTrigger value="ingredients">Ingredients</TabsTrigger>
                  <TabsTrigger value="recipes">Recipes</TabsTrigger>
                </TabsList>
              </div>
              <TabsContent value="ingredients">
                <IngredientList
                  initialItems={fields.filter(
                    item => item.kind === "ingredient",
                  )}
                  onSave={ingredients => {
                    const childRecipes = fields.filter(
                      item => item.kind === "childRecipe",
                    );
                    replace([...ingredients, ...childRecipes]);
                    setIngredientOpen(false);
                  }}
                />
              </TabsContent>
              <TabsContent value="recipes">
                <RecipeList
                  initialItems={fields.filter(
                    item => item.kind === "childRecipe",
                  )}
                  onSave={childRecipes => {
                    const ingredients = fields.filter(
                      item => item.kind === "ingredient",
                    );
                    replace([...ingredients, ...childRecipes]);
                    setIngredientOpen(false);
                  }}
                />
              </TabsContent>
            </Tabs>
          </SheetContent>
        </Sheet>
      </div>
      <div className="mt-3 rounded-xl border overflow-x-auto">
        <div
          className={cn(
            "grid gap-4 px-4 py-2.5 text-xs uppercase tracking-wide text-muted-foreground bg-muted/40 border-b",
            GRID_COLS,
          )}
        >
          <div>Ingredient</div>
          <div className="text-right">Quantity</div>
          <div>Unit</div>
          <div className="text-right">Cost</div>
          <div>Note</div>
          <div />
        </div>
        {fields.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-muted-foreground">
            <p>
              No ingredients.{" "}
              <span
                className="hover:underline hover:text-foreground transition-colors duration-200 cursor-pointer"
                onClick={() => setIngredientOpen(true)}
              >
                <Plus className="size-3 inline" /> Add
              </span>
            </p>
          </div>
        ) : (
          <ul className="divide-y">
            {fields.map((field, i) => (
              <RecipeListItem
                key={field.id}
                field={field}
                update={values => update(i, values)}
                remove={() => remove(i)}
              />
            ))}
            <li className="flex items-center justify-between gap-4 px-4 py-3 text-sm bg-muted/40">
              <div className="text-muted-foreground">
                {fields.length}{" "}
                {fields.length === 1 ? "ingredient" : "ingredients"}
              </div>
              <div className="flex items-center gap-6 tabular-nums">
                {costPerYield !== undefined && (
                  <div className="text-muted-foreground">
                    {money.format(costPerYield)} /{" "}
                    {RECIPE_YIELD_UNIT[yieldUnit].toLowerCase()}
                  </div>
                )}
                <div className="font-medium">
                  Total: {money.format(totalCost)}
                  {hasErrors && (
                    <span
                      className="ml-1 text-destructive"
                      title="Some items could not be calculated"
                    >
                      *
                    </span>
                  )}
                </div>
              </div>
            </li>
          </ul>
        )}
      </div>
    </div>
  );
};

const RecipeListItem = ({
  field,
  remove,
  update,
}: {
  field: RecipeItemField;
  remove: () => void;
  update: (values: RecipeItemField) => void;
}) => {
  const [isEditing, setIsEditing] = useState(false);

  const { workspace } = useWorkspace();
  const money = useCurrencyFormatter(workspace.locale, workspace.currency);

  let cost: number | undefined;
  try {
    cost = calculateRecipeItemCost(field);
  } catch {
    cost = undefined;
  }

  const unitLabel =
    field.kind === "ingredient"
      ? INGREDIENT_UNIT_LABEL[field.unit]
      : RECIPE_YIELD_UNIT[field.unit];

  return (
    <li
      key={field.id}
      className={cn(
        "group grid gap-4 pl-4 pr-2 py-3 items-center text-sm hover:bg-muted/40 transition-colors",
        GRID_COLS,
      )}
    >
      <div className="font-medium truncate">{field.name}</div>
      <div className="text-right tabular-nums">{field.quantity}</div>
      <div>{unitLabel}</div>
      <div className="text-right">
        {cost === undefined ? (
          <span
            className="text-destructive"
            title="Cost calculation failed — check the item's unit"
          >
            —
          </span>
        ) : (
          money.format(cost)
        )}
      </div>
      <div className="text-muted-foreground truncate">{field.note}</div>
      <div className="flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
        {field.kind === "ingredient" && (
          <EditIngredientDialog
            ingredient={field}
            open={isEditing}
            setOpen={setIsEditing}
            onSubmit={values => update(values)}
          />
        )}

        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Remove item"
          className="cursor-pointer"
          onClick={remove}
        >
          <Trash2 className="size-4" />
        </Button>
      </div>
    </li>
  );
};

export default RecipeItems;
