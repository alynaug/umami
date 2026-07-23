import { RecipeType, RecipeYieldUnit } from "@/generated/prisma/enums";

export const RECIPE_YIELD_UNIT: Record<RecipeYieldUnit, string> = {
  SERVING: "Serving",
  PIECE: "Piece",
  SLICE: "Slice",
  ML: "ml",
  L: "L",
  G: "g",
  KG: "kg",
};

export const RECIPE_TYPE_LABEL: Record<RecipeType, string> = {
  APPETIZERS: "Appetizers",
  PASTA: "Pasta",
  RICE: "Rice",
  NOODLES: "Noodles",
  SOUP: "Soup",
  MAIN: "Main",
  SALAD: "Salad",
  STEW: "Stew",
  BAKERY: "Bakery",
  DRINKS: "Drinks",
  OTHER: "Other",
};
