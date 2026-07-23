import type {
  Consumable,
  Ingredient,
  IngredientMeasurement,
  IngredientUnit,
  Recipe,
  RecipeConsumable,
  RecipeItem,
} from "@/generated/prisma/client";

type IngredientType = Pick<
  Ingredient,
  "name" | "baseUnit" | "purchaseQty" | "wastePct"
> & {
  purchasePrice: number;
  measurements: Pick<IngredientMeasurement, "unit" | "factor">[];
};

type RecipeType = Pick<Recipe, "name" | "yieldQty" | "yieldUnit"> & {
  items: RecipeItemWithRelations[];
};

export type RecipeItemWithRelations = Pick<RecipeItem, "quantity" | "unit"> & {
  ingredient: IngredientType | null;
  childRecipe: RecipeType | null;
};

type ConsumableType = Pick<Consumable, "name" | "purchaseQty"> & {
  purchasePrice: number;
};

export type RecipeConsumableWithRelations = Pick<
  RecipeConsumable,
  "quantity"
> & {
  consumable: ConsumableType;
};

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

/**
 * Factor of a measurement unit relative to the ingredient's base unit.
 */
export const getFactor = (ing: IngredientType, unit: IngredientUnit) => {
  if (unit === ing.baseUnit) return 1;
  return ing.measurements.find(m => m.unit === unit)?.factor ?? 1;
};

/**
 * Line cost = quantity × factor × cost-per-base-unit.
 * @throws If the recipe item's unit has no matching measurement on the ingredient.
 */
export const calculateIngredientCost = (
  ingredient: IngredientType,
  { quantity, unit }: Pick<RecipeItemWithRelations, "quantity" | "unit">,
): number => {
  const { purchasePrice, purchaseQty, wastePct } = ingredient;
  const costPerBaseUnit = getCostPerBaseUnit({
    purchasePrice,
    purchaseQty,
    wastePct,
  });

  // Get the factor of the measurement unit used for the recipe. Defaults to 1
  const notBaseUnit = unit !== ingredient.baseUnit;
  const factor = notBaseUnit
    ? ingredient.measurements.find(m => m.unit === unit)?.factor
    : 1;

  // if undefined or 0, throw an error
  if (!factor)
    throw new Error(
      `No matching measurement on "${ingredient.name}" for unit "${unit}"`,
    );

  return costPerBaseUnit * quantity * factor;
};

/** Line cost = quantity × (recursive batch cost / yieldQty). */
export const calculateChildRecipeCost = (
  childRecipe: RecipeType,
  { quantity, unit }: Pick<RecipeItemWithRelations, "quantity" | "unit">,
): number => {
  if (unit !== childRecipe.yieldUnit)
    throw new Error(
      `Sub-recipe "${childRecipe.name}" yields in "${childRecipe.yieldUnit}", not "${unit}"`,
    );
  const batchCost = calculateRecipeCost(childRecipe.items);
  return (batchCost / childRecipe.yieldQty) * quantity;
};

/**
 * Cost of one line item. Dispatches to the ingredient or sub-recipe calculator.
 * @throws If the item has neither an ingredient nor a child recipe.
 */
export const calculateRecipeItemCost = (
  recipeItem: RecipeItemWithRelations,
): number => {
  const { ingredient, childRecipe, quantity, unit } = recipeItem;

  if (ingredient)
    return calculateIngredientCost(ingredient, { quantity, unit });
  if (childRecipe)
    return calculateChildRecipeCost(childRecipe, { quantity, unit });

  throw new Error("RecipeItem has no ingredient or child recipe");
};

/** Line cost = quantity × (purchasePrice / purchaseQty). Consumables have no waste or units. */
export const calculateRecipeConsumableCost = (
  consumable: ConsumableType,
  { quantity }: Pick<RecipeConsumableWithRelations, "quantity">,
): number => (consumable.purchasePrice / consumable.purchaseQty) * quantity;

/** Total cost of a recipe: item line costs (recursing into sub-recipes) + consumable line costs. */
export const calculateRecipeCost = (
  recipeItems: RecipeItemWithRelations[],
  consumableItems: RecipeConsumableWithRelations[] = [],
): number => {
  const itemsCost = recipeItems.reduce(
    (acc, current) => acc + calculateRecipeItemCost(current),
    0,
  );
  const consumablesCost = consumableItems.reduce(
    (acc, rc) => acc + calculateRecipeConsumableCost(rc.consumable, rc),
    0,
  );
  return itemsCost + consumablesCost;
};
