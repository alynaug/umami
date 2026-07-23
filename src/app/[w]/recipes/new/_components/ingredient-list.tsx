"use client";

import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SheetClose } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import type { Ingredient } from "@/data/ingredients";
import { IngredientCategory, IngredientUnit } from "@/generated/prisma/enums";
import {
  INGREDIENT_CATEGORY_LABEL,
  INGREDIENT_UNIT_LABEL,
} from "@/lib/labels/ingredients";
import { getCostPerBaseUnit, getFactor } from "@/lib/recipe-cost";
import { cn } from "@/lib/utils";
import { useWorkspace } from "@/providers/workspace-provider";
import { useIngredientsQuery } from "@/queries/ingredients";
import { RecipeFormValues } from "@/schemas/recipes";

const ALL_CATEGORIES = "ALL" as const;
type CategoryFilter = IngredientCategory | typeof ALL_CATEGORIES;

type RecipeIngredientItem = RecipeFormValues["ingredients"][number];

// Selection = the recipe item shape. The schema already carries the
// ingredient snapshot (name, purchase price/qty, waste, measurements)
// so we don't need a separate `ingredient` field.
type Selection = RecipeIngredientItem;

const costFor = (sel: Selection) =>
  getCostPerBaseUnit(sel) *
  getFactor(sel, sel.unit as IngredientUnit) *
  sel.quantity;

const IngredientList = ({
  initialItems,
  onSave,
}: {
  initialItems: RecipeIngredientItem[];
  onSave: (items: RecipeIngredientItem[]) => void;
}) => {
  const { workspace } = useWorkspace();

  // Uncommitted search input — only commits to `filter` on Enter / button click.
  const [searchInput, setSearchInput] = useState("");
  const [filter, setFilter] = useState<{
    search: string;
    category: CategoryFilter;
  }>({
    search: "",
    category: ALL_CATEGORIES,
  });

  const [cursorStack, setCursorStack] = useState<(string | null)[]>([null]);

  const currentCursor = cursorStack[cursorStack.length - 1];
  const pageIndex = cursorStack.length - 1;

  const { data, isLoading, isFetching, isPlaceholderData } =
    useIngredientsQuery(workspace.slug, currentCursor, {
      q: filter.search.trim() || undefined,
      category:
        filter.category === ALL_CATEGORIES ? undefined : filter.category,
    });

  const commitSearch = () => {
    setFilter(f => ({ ...f, search: searchInput.trim() }));
    setCursorStack([null]);
  };

  const ingredients = data?.items ?? [];
  const nextCursor = data?.nextCursor ?? null;

  const [selections, setSelections] = useState<Map<string, Selection>>(
    () => new Map(initialItems.map(item => [item.childIngredientId, item])),
  );

  const toggle = (ing: Ingredient) => {
    setSelections(prev => {
      const next = new Map(prev);
      if (next.has(ing.id)) next.delete(ing.id);
      else
        next.set(ing.id, {
          name: ing.name,
          baseUnit: ing.baseUnit,
          purchaseQty: ing.purchaseQty,
          purchasePrice: ing.purchasePrice,
          wastePct: ing.wastePct,
          measurements: ing.measurements.map(m => ({
            unit: m.unit,
            factor: m.factor,
          })),
          childIngredientId: ing.id,
          quantity: 1,
          unit: ing.baseUnit,
        });
      return next;
    });
  };

  const updateSelection = (id: string, patch: Partial<Selection>) => {
    setSelections(prev => {
      const current = prev.get(id);
      if (!current) return prev;
      const next = new Map(prev);
      next.set(id, { ...current, ...patch });
      return next;
    });
  };

  const handleAdd = () => {
    onSave(Array.from(selections.values()));
  };

  const money = useMemo(
    () =>
      new Intl.NumberFormat(workspace.locale, {
        style: "currency",
        currency: workspace.currency,
      }),
    [workspace.currency, workspace.locale],
  );

  const totalCost = useMemo(() => {
    let total = 0;
    for (const sel of selections.values()) {
      total += costFor(sel);
    }
    return total;
  }, [selections]);

  const count = selections.size;

  const canPrev = pageIndex > 0 && !isFetching;
  const canNext = !!nextCursor && !isFetching;

  const goPrev = () => setCursorStack(s => s.slice(0, -1));
  const goNext = () => {
    if (nextCursor) setCursorStack(s => [...s, nextCursor]);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Filter */}
      <div className="flex items-center gap-2 px-4 py-2">
        <div className="relative flex-1">
          <Input
            autoFocus
            type="search"
            placeholder="Search ingredients…"
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Enter") {
                e.preventDefault();
                commitSearch();
              }
            }}
            className="pr-10"
          />
          <Button
            type="button"
            size="icon-sm"
            onClick={commitSearch}
            className="absolute right-0.5 top-0.5"
          >
            <Search className="size-4" />
          </Button>
        </div>
        <Select
          value={filter.category}
          onValueChange={value => {
            setFilter(f => ({ ...f, category: value as CategoryFilter }));
            setCursorStack([null]);
          }}
        >
          <SelectTrigger className="w-40">
            <SelectValue>
              {filter.category === ALL_CATEGORIES
                ? "All categories"
                : INGREDIENT_CATEGORY_LABEL[filter.category]}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_CATEGORIES}>All categories</SelectItem>
            {Object.entries(INGREDIENT_CATEGORY_LABEL).map(([key, label]) => (
              <SelectItem key={key} value={key}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* List */}
      <ul
        className={cn(
          "flex-1 overflow-y-auto divide-y",
          isPlaceholderData && "opacity-60",
        )}
      >
        {isLoading ? (
          Array.from({ length: 12 }).map((_, i) => (
            <li key={i} className="flex items-center gap-3 px-4 py-3">
              <Skeleton className="size-4 rounded" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-24" />
              </div>
            </li>
          ))
        ) : ingredients.length > 0 ? (
          ingredients.map(ing => {
            const selected = selections.get(ing.id);
            const baseCost = getCostPerBaseUnit(ing);
            const baseUnitLabel = INGREDIENT_UNIT_LABEL[ing.baseUnit];
            const unitOptions: IngredientUnit[] = [
              ing.baseUnit,
              ...ing.measurements
                .map(m => m.unit)
                .filter(u => u !== ing.baseUnit),
            ];
            return (
              <li
                key={ing.id}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 text-sm",
                  selected && "bg-muted/40",
                )}
              >
                <Checkbox
                  id={ing.id}
                  checked={!!selected}
                  onCheckedChange={() => toggle(ing)}
                />
                <label htmlFor={ing.id} className="min-w-0 mr-auto group">
                  <div className="font-medium truncate group-hover:text-primary transition-colors duration-200">
                    {ing.name}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {money.format(baseCost)} / {baseUnitLabel}
                  </div>
                </label>
                {selected && (
                  <>
                    <Input
                      type="number"
                      min={0}
                      step="any"
                      className="w-24 no-arrows"
                      value={selected.quantity.toString()}
                      onChange={e => {
                        const value = Number.parseFloat(e.target.value);
                        const number = Number.isNaN(value) ? 0 : value;
                        updateSelection(ing.id, {
                          quantity: Math.round(number * 100) / 100,
                        });
                      }}
                    />
                    <Select
                      value={selected.unit}
                      onValueChange={value =>
                        updateSelection(ing.id, {
                          unit: value as IngredientUnit,
                        })
                      }
                    >
                      <SelectTrigger className="w-24">
                        <SelectValue>
                          {INGREDIENT_UNIT_LABEL[selected.unit]}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {unitOptions.map(u => (
                          <SelectItem key={u} value={u}>
                            {INGREDIENT_UNIT_LABEL[u]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <div className="w-24 text-right tabular-nums font-medium">
                      {money.format(costFor(selected))}
                    </div>
                  </>
                )}
              </li>
            );
          })
        ) : (
          <div className="px-4 py-8 text-center text-sm text-muted-foreground">
            No ingredients found.
          </div>
        )}
      </ul>

      <div className="flex items-center justify-between border-t px-4 py-2">
        <div className="text-xs text-muted-foreground">
          Page {pageIndex + 1}
        </div>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={goPrev}
            disabled={!canPrev}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={goNext}
            disabled={!canNext}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-between border-t px-4 py-3">
        <div className="text-sm">
          <span className="text-muted-foreground">
            {count} selected · Total{" "}
          </span>
          <span className="font-medium tabular-nums">
            {money.format(totalCost)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <SheetClose render={<Button variant="ghost">Cancel</Button>} />
          <Button type="button" onClick={handleAdd} disabled={count === 0}>
            Save
          </Button>
        </div>
      </div>
    </div>
  );
};

export default IngredientList;
