import { z } from "zod";

import {
  IngredientUnit,
  RecipeKind,
  RecipeType,
  RecipeYieldUnit,
} from "@/generated/prisma/enums";

export const ingredientItemSchema = z.object({
  kind: z.literal("ingredient"),
  name: z.string().min(1, "Ingredient name is required"),
  baseUnit: z.enum(IngredientUnit),
  purchaseQty: z
    .number()
    .min(0.0001, "Purchase quantity must be greater than 0"),
  purchasePrice: z
    .number()
    .min(0, "Purchase price must be greater than or equal to 0"),
  wastePct: z
    .number()
    .min(0)
    .max(1, "Waste percentage must be between 0 and 1"),
  measurements: z.array(
    z.object({
      unit: z.enum(IngredientUnit),
      factor: z.number().min(0.0001, "Factor must be greater than 0"),
    }),
  ),
  childIngredientId: z.string().min(1, "Ingredient ID is required"),
  quantity: z.number().min(0.0001, "Quantity must be greater than 0"),
  unit: z.enum(IngredientUnit),
  note: z.string().max(500, "Note must be at most 500 characters").optional(),
});

export const childRecipeItemSchema = z.object({
  kind: z.literal("childRecipe"),
  name: z.string().min(1, "Recipe name is required"),
  yieldQty: z.number().min(0.0001, "Yield quantity must be greater than 0"),
  yieldUnit: z.enum(RecipeYieldUnit),
  cachedCost: z
    .number()
    .min(0, "Cached cost must be greater than or equal to 0"),
  childRecipeId: z.string().min(1, "Recipe ID is required"),
  quantity: z.number().min(0.0001, "Quantity must be greater than 0"),
  unit: z.enum(RecipeYieldUnit),
  note: z.string().max(500, "Note must be at most 500 characters").optional(),
});

export const recipeItemSchema = z.discriminatedUnion("kind", [
  ingredientItemSchema,
  childRecipeItemSchema,
]);

export const consumableItemSchema = z.object({
  name: z.string().min(1, "Consumable name is required"),
  purchaseQty: z
    .number()
    .min(0.0001, "Purchase quantity must be greater than 0"),
  purchasePrice: z
    .number()
    .min(0, "Purchase price must be greater than or equal to 0"),
  consumableId: z.string().min(1, "Consumable ID is required"),
  quantity: z.number().min(0.0001, "Quantity must be greater than 0"),
});

export const createRecipeSchema = z.object({
  workspaceSlug: z.string().min(1),
  name: z
    .string()
    .min(1, "Recipe name is required")
    .max(100, "Recipe name must be at most 100 characters"),
  description: z
    .string()
    .max(500, "Description must be at most 500 characters")
    .optional(),
  kind: z.enum(RecipeKind).default(RecipeKind.DISH),
  type: z.enum(RecipeType).default(RecipeType.APPETIZERS),
  yieldQty: z.number().min(1),
  yieldUnit: z.enum(RecipeYieldUnit).default(RecipeYieldUnit.SERVING),

  qFactorPct: z.number().min(0).max(1),

  items: z.array(recipeItemSchema).min(1, "At least one item is required"),
  consumables: z.array(consumableItemSchema).optional(),
});

export type RecipeFormValues = z.infer<typeof createRecipeSchema>;
export type IngredientItem = z.infer<typeof ingredientItemSchema>;
export type ChildRecipeItem = z.infer<typeof childRecipeItemSchema>;
export type RecipeItem = z.infer<typeof recipeItemSchema>;
export type ConsumableItem = z.infer<typeof consumableItemSchema>;
