"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useFieldArray, useFormContext } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { RecipeFormValues } from "@/schemas/recipes";

import IngredientList from "./ingredient-list";

const GRID_COLS =
  "grid-cols-[minmax(160px,1fr)_100px_100px_minmax(160px,1fr)_40px]";

const RecipeItems = () => {
  const [ingredientOpen, setIngredientOpen] = useState(false);

  const form = useFormContext<RecipeFormValues>();
  const { fields, remove, replace } = useFieldArray({
    control: form.control,
    name: "ingredients",
  });
  console.log({ fields });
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
            <IngredientList
              initialItems={fields}
              onSave={items => {
                replace(items);
                setIngredientOpen(false);
              }}
            />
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
          <div>Note</div>
          <div />
        </div>
        {fields.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-muted-foreground">
            No ingredients added yet.
          </div>
        ) : (
          <ul className="divide-y">
            {fields.map((field, index) => (
              <li
                key={field.id}
                className={cn(
                  "group grid gap-4 px-4 py-3 items-center text-sm hover:bg-muted/40 transition-colors",
                  GRID_COLS,
                )}
              >
                <div className="font-medium truncate">{field.name}</div>
                <div className="text-right tabular-nums">{field.quantity}</div>
                <div>{field.unit}</div>
                <div className="text-muted-foreground truncate">
                  {field.note}
                </div>
                <div className="flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => remove(index)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default RecipeItems;
