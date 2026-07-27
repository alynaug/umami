import { describe, expect, test } from "vitest";

import type { ChildRecipeItem, IngredientItem } from "@/schemas/recipes";

import {
  calculateChildRecipeCost,
  calculateIngredientCost,
  calculateRecipeCost,
  calculateRecipeItemCost,
  getCostPerBaseUnit,
} from "./recipe-cost";

type IngredientSnapshot = Pick<
  IngredientItem,
  | "name"
  | "baseUnit"
  | "purchaseQty"
  | "purchasePrice"
  | "wastePct"
  | "measurements"
>;

const ingredientItem = (
  snap: IngredientSnapshot,
  use: Pick<IngredientItem, "quantity" | "unit">,
): IngredientItem => ({
  kind: "ingredient",
  ...snap,
  ...use,
  childIngredientId: `${snap.name}-id`,
});

const childRecipeItem = (
  snap: Pick<
    ChildRecipeItem,
    "name" | "yieldQty" | "yieldUnit" | "cachedCost"
  >,
  use: Pick<ChildRecipeItem, "quantity" | "unit">,
): ChildRecipeItem => ({
  kind: "childRecipe",
  ...snap,
  ...use,
  childRecipeId: `${snap.name}-id`,
});

const riceNoodles: IngredientSnapshot = {
  name: "Rice Noodles",
  purchasePrice: 45,
  purchaseQty: 500,
  baseUnit: "G",
  wastePct: 0.05,
  measurements: [],
};

const shrimp: IngredientSnapshot = {
  name: "Shrimp",
  purchasePrice: 380,
  purchaseQty: 1000,
  baseUnit: "G",
  wastePct: 0.15,
  measurements: [{ unit: "PIECE", factor: 20 }],
};

const egg: IngredientSnapshot = {
  name: "Egg",
  purchasePrice: 150,
  purchaseQty: 30,
  baseUnit: "PIECE",
  wastePct: 0,
  measurements: [],
};

const tamarind: IngredientSnapshot = {
  name: "Tamarind Paste",
  purchasePrice: 80,
  purchaseQty: 500,
  baseUnit: "ML",
  wastePct: 0,
  measurements: [],
};

const fishSauce: IngredientSnapshot = {
  name: "Fish Sauce",
  purchasePrice: 65,
  purchaseQty: 700,
  baseUnit: "ML",
  wastePct: 0,
  measurements: [{ unit: "L", factor: 1000 }],
};

const palmSugar: IngredientSnapshot = {
  name: "Palm Sugar",
  purchasePrice: 55,
  purchaseQty: 500,
  baseUnit: "G",
  wastePct: 0.02,
  measurements: [{ unit: "KG", factor: 1000 }],
};

const sauceItems = [
  ingredientItem(tamarind, { quantity: 30, unit: "ML" }),
  ingredientItem(fishSauce, { quantity: 20, unit: "ML" }),
  ingredientItem(palmSugar, { quantity: 25, unit: "G" }),
];
const sauceCachedCost = calculateRecipeCost(sauceItems);

const sauceSnapshot = {
  name: "Pad Thai Sauce",
  yieldQty: 500,
  yieldUnit: "ML" as const,
  cachedCost: sauceCachedCost,
};

const padThaiItems = [
  ingredientItem(riceNoodles, { quantity: 200, unit: "G" }),
  ingredientItem(shrimp, { quantity: 120, unit: "G" }),
  childRecipeItem(sauceSnapshot, { quantity: 60, unit: "ML" }),
  ingredientItem(egg, { quantity: 1, unit: "PIECE" }),
];

describe("getCostPerBaseUnit", () => {
  test("divides price by full quantity when no waste", () => {
    expect(
      getCostPerBaseUnit({ purchasePrice: 80, purchaseQty: 500, wastePct: 0 }),
    ).toBeCloseTo(0.16, 6);
  });

  test("reduces effective quantity by waste percentage", () => {
    expect(
      getCostPerBaseUnit({
        purchasePrice: 45,
        purchaseQty: 500,
        wastePct: 0.05,
      }),
    ).toBeCloseTo(0.094737, 6);
  });

  test("defaults wastePct to 0 when omitted", () => {
    expect(
      getCostPerBaseUnit({ purchasePrice: 150, purchaseQty: 30 }),
    ).toBeCloseTo(5, 6);
  });
});

describe("calculateIngredientCost", () => {
  test("uses factor 1 when recipe unit matches base unit", () => {
    expect(
      calculateIngredientCost(riceNoodles, { quantity: 200, unit: "G" }),
    ).toBeCloseTo(18.947368, 6);
  });

  test("applies measurement factor when recipe uses non-base unit", () => {
    // 6 pieces × 20 g factor = 120 g equivalent
    expect(
      calculateIngredientCost(shrimp, { quantity: 6, unit: "PIECE" }),
    ).toBeCloseTo(53.647059, 6);
  });

  test("throws with ingredient name when recipe unit has no matching measurement", () => {
    expect(() =>
      calculateIngredientCost(riceNoodles, { quantity: 1, unit: "KG" }),
    ).toThrow(/Rice Noodles.*KG/);
  });
});

describe("calculateChildRecipeCost", () => {
  test("divides cached cost by yieldQty and multiplies by recipe quantity", () => {
    expect(
      calculateChildRecipeCost(
        childRecipeItem(sauceSnapshot, { quantity: 60, unit: "ML" }),
      ),
    ).toBeCloseTo((sauceCachedCost / 500) * 60, 6);
  });

  test("throws when recipe unit does not match childRecipe yieldUnit", () => {
    expect(() =>
      calculateChildRecipeCost(
        childRecipeItem(sauceSnapshot, { quantity: 1, unit: "L" }),
      ),
    ).toThrow(/Pad Thai Sauce/);
  });
});

describe("calculateRecipeItemCost", () => {
  test("dispatches to ingredient branch when kind is ingredient", () => {
    expect(
      calculateRecipeItemCost(
        ingredientItem(egg, { quantity: 1, unit: "PIECE" }),
      ),
    ).toBeCloseTo(5, 6);
  });

  test("dispatches to childRecipe branch when kind is childRecipe", () => {
    expect(
      calculateRecipeItemCost(
        childRecipeItem(sauceSnapshot, { quantity: 60, unit: "ML" }),
      ),
    ).toBeCloseTo((sauceCachedCost / 500) * 60, 6);
  });
});

describe("calculateRecipeCost", () => {
  test("sums line costs across ingredient and childRecipe items", () => {
    const expected =
      calculateIngredientCost(riceNoodles, { quantity: 200, unit: "G" }) +
      calculateIngredientCost(shrimp, { quantity: 120, unit: "G" }) +
      (sauceCachedCost / 500) * 60 +
      calculateIngredientCost(egg, { quantity: 1, unit: "PIECE" });
    expect(calculateRecipeCost(padThaiItems)).toBeCloseTo(expected, 6);
  });

  test("returns 0 for empty item list", () => {
    expect(calculateRecipeCost([])).toBe(0);
  });
});
