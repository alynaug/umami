"use client";

import { AlertCircle, HelpCircle } from "lucide-react";
import { useMemo } from "react";
import { useFormContext } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useCurrencyFormatter } from "@/hooks/use-currency-formatter";
import { RECIPE_YIELD_UNIT } from "@/lib/labels/recipes";
import {
  calculateRecipeCost,
  calculateRecipeItemCost,
} from "@/lib/recipe-cost";
import { cn } from "@/lib/utils";
import { useWorkspace } from "@/providers/workspace-provider";
import { RecipeFormValues } from "@/schemas/recipes";

export const CostBreakdown = () => {
  const { workspace } = useWorkspace();

  const money = useCurrencyFormatter(workspace.locale, workspace.currency);

  const form = useFormContext<RecipeFormValues>();
  const items = useMemo(() => form.watch("items") ?? [], [form]);
  const consumables = useMemo(() => form.watch("consumables") ?? [], [form]);
  const qFactorPct = form.watch("qFactorPct") ?? 0;
  const yieldQty = form.watch("yieldQty");
  const yieldUnit = form.watch("yieldUnit");

  const { itemsCost, hasErrors } = useMemo(() => {
    let total = 0;
    let hasErrors = false;
    for (const item of items) {
      try {
        total += calculateRecipeItemCost(item);
      } catch {
        hasErrors = true;
      }
    }
    return { itemsCost: total, hasErrors };
  }, [items]);

  const consumablesCost = useMemo(
    () => calculateRecipeCost([], consumables),
    [consumables],
  );

  const showIngredients = items.length > 0;
  const showConsumables = consumables.length > 0;
  const showSubtotal = showIngredients && showConsumables;

  const subtotal = itemsCost + consumablesCost;
  const qFactorCost = subtotal * qFactorPct;
  const grandTotal = subtotal + qFactorCost;
  const perYield = yieldQty && yieldQty > 0 ? grandTotal / yieldQty : undefined;
  const yieldUnitLabel = RECIPE_YIELD_UNIT[yieldUnit].toLowerCase();

  // if (items.length === 0 || consumables.length === 0) return null;

  return (
    <div className="rounded-xl border overflow-hidden">
      {/* Breakdown rows */}
      <dl className="text-sm divide-y">
        {showIngredients && (
          <BreakdownRow
            label="Ingredients & sub-recipes"
            value={money.format(itemsCost)}
          />
        )}
        {showConsumables && (
          <BreakdownRow
            label="Consumables"
            value={money.format(consumablesCost)}
          />
        )}
        {showSubtotal && (
          <BreakdownRow
            label="Subtotal"
            value={money.format(subtotal)}
            className="border-t font-medium text-foreground bg-muted/30"
          />
        )}
        <BreakdownRow
          label={
            <Field orientation="horizontal" className="items-center">
              <FieldLabel
                htmlFor="qFactorPct"
                className="flex items-center gap-1"
              >
                Q Factor %
                <QFactorHelp />
              </FieldLabel>
              <div className="relative w-24">
                <Input
                  id="qFactorPct"
                  type="number"
                  step="0.1"
                  min={0}
                  max={100}
                  className="no-arrows pr-6"
                  value={(qFactorPct * 100).toString()}
                  onChange={e => {
                    const pct = Number.parseFloat(e.target.value);
                    form.setValue(
                      "qFactorPct",
                      Number.isNaN(pct)
                        ? 0
                        : Math.max(0, Math.min(100, pct)) / 100,
                      { shouldValidate: true },
                    );
                  }}
                />
                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                  %
                </span>
              </div>
            </Field>
          }
          value={`+ ${money.format(qFactorCost)}`}
        />
      </dl>

      {/* Hero: grand total */}
      <div className="px-4 py-5 bg-muted/30 border-t">
        <div className="text-xs uppercase tracking-wide text-muted-foreground">
          Grand total
        </div>
        <div className="mt-1 flex items-baseline gap-3 tabular-nums">
          <span className="text-3xl font-semibold">
            {money.format(grandTotal)}
          </span>
          {perYield !== undefined && (
            <span className="text-sm text-muted-foreground">
              {money.format(perYield)} / {yieldUnitLabel}
            </span>
          )}
        </div>
        {hasErrors && (
          <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-destructive">
            <AlertCircle className="size-3.5" />
            Some items could not be calculated — check unit mismatches
          </div>
        )}
      </div>
    </div>
  );
};

const QFactorHelp = () => (
  <Popover>
    <PopoverTrigger
      render={
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="What is Q Factor?"
          className="text-muted-foreground hover:text-foreground"
        >
          <HelpCircle className="size-3.5" />
        </Button>
      }
    />
    <PopoverContent className="w-72 text-sm" align="start">
      <div className="space-y-2">
        <div className="font-medium">Q Factor (Quality Factor)</div>
        <p className="text-muted-foreground">
          A small percentage added to raw ingredient cost to cover items served
          alongside a dish but not tracked in the recipe — bread and butter,
          condiments, garnishes, staff tastings, and normal spillage.
        </p>
        <p className="text-muted-foreground">
          Typical range is <span className="font-medium">3–10%</span>. Set a
          workspace-wide default in settings.
        </p>
      </div>
    </PopoverContent>
  </Popover>
);

const BreakdownRow = ({
  label,
  value,
  className,
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  className?: string;
}) => (
  <div
    className={cn(
      "flex items-center justify-between gap-4 px-4 h-12 text-muted-foreground tabular-nums",
      className,
    )}
  >
    <dt>{label}</dt>
    <dd>{value}</dd>
  </div>
);
