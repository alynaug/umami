import type { IngredientUnit } from "@/generated/prisma/enums";
import type {
  ChildRecipeItem,
  ConsumableItem,
  IngredientItem,
  RecipeItem,
} from "@/schemas/recipes";

type IngredientSnapshot = Pick<
  IngredientItem,
  | "name"
  | "baseUnit"
  | "purchaseQty"
  | "purchasePrice"
  | "wastePct"
  | "measurements"
>;

/** Cost of one usable base unit, after accounting for waste. */
export const getCostPerBaseUnit = ({
  purchasePrice,
  purchaseQty,
  wastePct = 0,
}: {
  purchasePrice: number;
  purchaseQty: number;
  wastePct?: number;
}): number => purchasePrice / (purchaseQty * (1 - wastePct));

/** Line cost = quantity × factor × cost-per-base-unit. */
export const calculateIngredientCost = (
  ingredient: IngredientSnapshot,
  { quantity, unit }: { quantity: number; unit: IngredientUnit },
): number => {
  const { purchasePrice, purchaseQty, wastePct } = ingredient;
  const costPerBaseUnit = getCostPerBaseUnit({
    purchasePrice,
    purchaseQty,
    wastePct,
  });

  const factor =
    unit === ingredient.baseUnit
      ? 1
      : ingredient.measurements.find(m => m.unit === unit)?.factor;

  if (!factor)
    throw new Error(
      `No matching measurement on "${ingredient.name}" for unit "${unit}"`,
    );

  return costPerBaseUnit * quantity * factor;
};

/** Line cost = quantity × (snapshot batch cost / yieldQty). */
export const calculateChildRecipeCost = (item: ChildRecipeItem): number => {
  if (item.unit !== item.yieldUnit)
    throw new Error(
      `Sub-recipe "${item.name}" yields in "${item.yieldUnit}", not "${item.unit}"`,
    );
  return (item.cachedCost / item.yieldQty) * item.quantity;
};

/** Line cost = quantity × (purchasePrice / purchaseQty). Consumables have no waste or units. */
export const calculateConsumableCost = (
  consumable: Pick<ConsumableItem, "purchasePrice" | "purchaseQty">,
  { quantity }: { quantity: number },
): number => (consumable.purchasePrice / consumable.purchaseQty) * quantity;

/** Cost of one line item, dispatched on `kind`. */
export const calculateRecipeItemCost = (item: RecipeItem): number =>
  item.kind === "ingredient"
    ? calculateIngredientCost(item, item)
    : calculateChildRecipeCost(item);

/** Total cost of a recipe: item line costs + consumable line costs. */
export const calculateRecipeCost = (
  items: RecipeItem[],
  consumables: ConsumableItem[] = [],
): number => {
  const itemsCost = items.reduce(
    (acc, item) => acc + calculateRecipeItemCost(item),
    0,
  );
  const consumablesCost = consumables.reduce(
    (acc, c) => acc + calculateConsumableCost(c, c),
    0,
  );
  return itemsCost + consumablesCost;
};
