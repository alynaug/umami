import { describe, expect, test } from "vitest";

import {
  calculateChildRecipeCost,
  calculateIngredientCost,
  calculateRecipeCost,
  calculateRecipeItemCost,
  getCostPerBaseUnit,
  RecipeItemWithRelations,
} from "./recipe-cost";

type IngredientArg = NonNullable<RecipeItemWithRelations["ingredient"]>;
type RecipeArg = NonNullable<RecipeItemWithRelations["childRecipe"]>;

const item = (
  overrides: Pick<RecipeItemWithRelations, "quantity" | "unit"> &
    Partial<RecipeItemWithRelations>,
): RecipeItemWithRelations => ({
  ingredient: null,
  childRecipe: null,
  ...overrides,
});

const riceNoodles: IngredientArg = {
  name: "Rice Noodles",
  purchasePrice: 45,
  purchaseQty: 500,
  baseUnit: "G",
  wastePct: 0.05,
  measurements: [],
};

const shrimp: IngredientArg = {
  name: "Shrimp",
  purchasePrice: 380,
  purchaseQty: 1000,
  baseUnit: "G",
  wastePct: 0.15,
  measurements: [{ unit: "PIECE", factor: 20 }],
};

const egg: IngredientArg = {
  name: "Egg",
  purchasePrice: 150,
  purchaseQty: 30,
  baseUnit: "PIECE",
  wastePct: 0,
  measurements: [],
};

const tamarind: IngredientArg = {
  name: "Tamarind Paste",
  purchasePrice: 80,
  purchaseQty: 500,
  baseUnit: "ML",
  wastePct: 0,
  measurements: [],
};

const fishSauce: IngredientArg = {
  name: "Fish Sauce",
  purchasePrice: 65,
  purchaseQty: 700,
  baseUnit: "ML",
  wastePct: 0,
  measurements: [{ unit: "L", factor: 1000 }],
};

const palmSugar: IngredientArg = {
  name: "Palm Sugar",
  purchasePrice: 55,
  purchaseQty: 500,
  baseUnit: "G",
  wastePct: 0.02,
  measurements: [{ unit: "KG", factor: 1000 }],
};

const sauceRecipe: RecipeArg = {
  name: "Pad Thai Sauce",
  yieldQty: 500,
  yieldUnit: "ML",
  items: [
    item({ quantity: 30, unit: "ML", ingredient: tamarind }),
    item({ quantity: 20, unit: "ML", ingredient: fishSauce }),
    item({ quantity: 25, unit: "G", ingredient: palmSugar }),
  ],
};

const padThaiItems: RecipeItemWithRelations[] = [
  item({ quantity: 200, unit: "G", ingredient: riceNoodles }),
  item({ quantity: 120, unit: "G", ingredient: shrimp }),
  item({ quantity: 60, unit: "ML", childRecipe: sauceRecipe }),
  item({ quantity: 1, unit: "PIECE", ingredient: egg }),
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
  test("divides batch cost by yieldQty and multiplies by recipe quantity", () => {
    expect(
      calculateChildRecipeCost(sauceRecipe, { quantity: 60, unit: "ML" }),
    ).toBeCloseTo(1.135592, 6);
  });

  test("throws when recipe unit does not match childRecipe yieldUnit", () => {
    expect(() =>
      calculateChildRecipeCost(sauceRecipe, { quantity: 1, unit: "L" }),
    ).toThrow(/Pad Thai Sauce/);
  });
});

describe("calculateRecipeItemCost", () => {
  test("dispatches to ingredient branch when ingredient is set", () => {
    expect(
      calculateRecipeItemCost(
        item({ quantity: 1, unit: "PIECE", ingredient: egg }),
      ),
    ).toBeCloseTo(5, 6);
  });

  test("dispatches to childRecipe branch when childRecipe is set", () => {
    expect(
      calculateRecipeItemCost(
        item({ quantity: 60, unit: "ML", childRecipe: sauceRecipe }),
      ),
    ).toBeCloseTo(1.135592, 6);
  });

  test("throws when neither ingredient nor childRecipe is set", () => {
    expect(() =>
      calculateRecipeItemCost(item({ quantity: 1, unit: "G" })),
    ).toThrow(/no ingredient or child recipe/);
  });
});

describe("calculateRecipeCost", () => {
  test("sums line costs and recurses into sub-recipes", () => {
    expect(calculateRecipeCost(padThaiItems)).toBeCloseTo(78.730019, 6);
  });

  test("returns 0 for empty item list", () => {
    expect(calculateRecipeCost([])).toBe(0);
  });
});
