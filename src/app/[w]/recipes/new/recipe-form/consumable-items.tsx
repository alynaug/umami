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
import { useCurrencyFormatter } from "@/hooks/use-currency-formatter";
import { calculateConsumableCost } from "@/lib/recipe-cost";
import { cn } from "@/lib/utils";
import { useWorkspace } from "@/providers/workspace-provider";
import { RecipeFormValues } from "@/schemas/recipes";

import ConsumableList from "../_components/consumable-list";
import EditConsumableDialog from "../_components/edit-consumable-dialog";

const GRID_COLS = "grid-cols-[minmax(160px,1fr)_80px_80px_120px_80px]";

export type ConsumableField = FieldArrayWithId<
  RecipeFormValues,
  "consumables",
  "id"
>;

const ConsumableItems = () => {
  const [consumableOpen, setConsumableOpen] = useState(false);

  const { workspace } = useWorkspace();
  const money = useCurrencyFormatter(workspace.locale, workspace.currency);

  const form = useFormContext<RecipeFormValues>();
  const { fields, remove, replace, update } = useFieldArray({
    control: form.control,
    name: "consumables",
  });

  const yieldQty = form.watch("yieldQty");
  const yieldUnit = form.watch("yieldUnit");

  const totalCost = useMemo(
    () =>
      fields.reduce(
        (sum, field) =>
          sum + calculateConsumableCost(field, { quantity: field.quantity }),
        0,
      ),
    [fields],
  );

  const costPerYield =
    yieldQty && yieldQty > 0 ? totalCost / yieldQty : undefined;

  return (
    <div>
      <div className="flex justify-between">
        <div />
        <Sheet open={consumableOpen} onOpenChange={setConsumableOpen}>
          <SheetTrigger
            render={
              <Button size="sm">
                <Plus /> Add consumable
              </Button>
            }
          />
          <SheetContent
            className="data-[side=right]:sm:max-w-3xl"
            showCloseButton={false}
          >
            <SheetHeader className="sr-only">
              <SheetTitle>Add consumable</SheetTitle>
              <SheetDescription>
                Search and select consumables to add to this recipe.
              </SheetDescription>
            </SheetHeader>
            <ConsumableList
              initialItems={fields}
              onSave={items => {
                replace(items);
                setConsumableOpen(false);
              }}
            />
          </SheetContent>
        </Sheet>
      </div>
      <div className="mt-3 rounded-xl border overflow-x-auto">
        <div
          className={cn(
            "grid gap-4 pl-4 pr-2 py-2.5 text-xs uppercase tracking-wide text-muted-foreground bg-muted/40 border-b",
            GRID_COLS,
          )}
        >
          <div>Consumable</div>
          <div className="text-right">Quantity</div>
          <div>Unit</div>
          <div className="text-right">Cost</div>
          <div />
        </div>
        {fields.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-muted-foreground">
            <p>
              No consumables.{" "}
              <span
                className="hover:underline hover:text-foreground transition-colors duration-200 cursor-pointer"
                onClick={() => setConsumableOpen(true)}
              >
                <Plus className="size-3 inline" /> Add
              </span>
            </p>
          </div>
        ) : (
          <ul className="divide-y">
            {fields.map((field, i) => (
              <ConsumableListItem
                key={field.id}
                field={field}
                update={values => update(i, values)}
                remove={() => remove(i)}
              />
            ))}
            <li className="flex items-center justify-between gap-4 px-4 py-3 text-sm bg-muted/40">
              <div className="text-muted-foreground">
                {fields.length}{" "}
                {fields.length === 1 ? "consumable" : "consumables"}
              </div>
              <div className="flex items-center gap-6 tabular-nums">
                {costPerYield !== undefined && (
                  <div className="text-muted-foreground">
                    {money.format(costPerYield)} / {yieldUnit.toLowerCase()}
                  </div>
                )}
                <div className="font-medium">
                  Total: {money.format(totalCost)}
                </div>
              </div>
            </li>
          </ul>
        )}
      </div>
    </div>
  );
};

const ConsumableListItem = ({
  field,
  remove,
  update,
}: {
  field: ConsumableField;
  remove: () => void;
  update: (values: ConsumableField) => void;
}) => {
  const [isEditing, setIsEditing] = useState(false);

  const { workspace } = useWorkspace();
  const money = useCurrencyFormatter(workspace.locale, workspace.currency);

  const cost = calculateConsumableCost(field, {
    quantity: field.quantity,
  });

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
      <div>piece</div>
      <div className="text-right">{money.format(cost)}</div>
      <div className="flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
        <EditConsumableDialog
          consumable={field}
          open={isEditing}
          setOpen={setIsEditing}
          onSubmit={values => update(values)}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Remove consumable"
          className="cursor-pointer"
          onClick={remove}
        >
          <Trash2 className="size-4" />
        </Button>
      </div>
    </li>
  );
};

export default ConsumableItems;
