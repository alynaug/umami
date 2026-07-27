"use client";

import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { SheetClose } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import type { Consumable } from "@/data/consumables";
import { useCurrencyFormatter } from "@/hooks/use-currency-formatter";
import { calculateConsumableCost } from "@/lib/recipe-cost";
import { cn } from "@/lib/utils";
import { useWorkspace } from "@/providers/workspace-provider";
import { useConsumablesQuery } from "@/queries/consumables";
import { RecipeFormValues } from "@/schemas/recipes";

type RecipeConsumableItem = NonNullable<RecipeFormValues["consumables"]>[number];

const ConsumableList = ({
  initialItems,
  onSave,
}: {
  initialItems: RecipeConsumableItem[];
  onSave: (items: RecipeConsumableItem[]) => void;
}) => {
  const { workspace } = useWorkspace();
  const money = useCurrencyFormatter(workspace.locale, workspace.currency);

  const [selections, setSelections] = useState<
    Map<string, RecipeConsumableItem>
  >(() => new Map(initialItems.map(item => [item.consumableId, item])));
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [cursorStack, setCursorStack] = useState<(string | null)[]>([null]);

  const currentCursor = cursorStack[cursorStack.length - 1];
  const pageIndex = cursorStack.length - 1;

  const { data, isLoading, isFetching, isPlaceholderData } =
    useConsumablesQuery(workspace.slug, currentCursor, {
      q: search.trim() || undefined,
    });

  const consumables = data?.items ?? [];
  const nextCursor = data?.nextCursor ?? null;

  const totalCost = useMemo(() => {
    let total = 0;
    for (const sel of selections.values()) {
      total += calculateConsumableCost(sel, { quantity: sel.quantity });
    }
    return total;
  }, [selections]);

  const commitSearch = () => {
    setSearch(searchInput.trim());
    setCursorStack([null]);
  };

  const toggle = (con: Consumable) => {
    setSelections(prev => {
      const next = new Map(prev);
      if (next.has(con.id)) next.delete(con.id);
      else
        next.set(con.id, {
          name: con.name,
          purchaseQty: con.purchaseQty,
          purchasePrice: con.purchasePrice,
          consumableId: con.id,
          quantity: 1,
        });
      return next;
    });
  };

  const updateSelection = (
    id: string,
    patch: Partial<RecipeConsumableItem>,
  ) => {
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

  const count = selections.size;
  const canPrev = pageIndex > 0 && !isFetching;
  const canNext = !!nextCursor && !isFetching;

  const goPrev = () => setCursorStack(s => s.slice(0, -1));
  const goNext = () => {
    if (nextCursor) setCursorStack(s => [...s, nextCursor]);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-4 py-2">
        <div className="relative flex-1">
          <Input
            autoFocus
            type="search"
            placeholder="Search consumables…"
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
      </div>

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
        ) : consumables.length > 0 ? (
          consumables.map(con => {
            const selected = selections.get(con.id);
            const unitCost = con.purchasePrice / con.purchaseQty;

            return (
              <li
                key={con.id}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 text-sm",
                  selected && "bg-muted/40",
                )}
              >
                <Checkbox
                  id={con.id}
                  checked={!!selected}
                  onCheckedChange={() => toggle(con)}
                />
                <label htmlFor={con.id} className="min-w-0 mr-auto group">
                  <div className="font-medium truncate group-hover:text-primary transition-colors duration-200">
                    {con.name}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {money.format(unitCost)} / piece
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
                        updateSelection(con.id, {
                          quantity: Math.round(number * 100) / 100,
                        });
                      }}
                    />
                    <div className="w-24 text-right tabular-nums font-medium">
                      {money.format(
                        calculateConsumableCost(con, {
                          quantity: selected.quantity,
                        }),
                      )}
                    </div>
                  </>
                )}
              </li>
            );
          })
        ) : (
          <div className="px-4 py-8 text-center text-sm text-muted-foreground">
            No consumables found.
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

export default ConsumableList;
