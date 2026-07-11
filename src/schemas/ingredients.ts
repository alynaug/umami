import z from 'zod';

import { IngredientCategory, IngredientUnit } from '@/generated/prisma/enums';

export const createIngredientSchema = z.object({
  workspaceSlug: z.string().min(1),
  name: z
    .string()
    .trim()
    .min(1, 'Name is required')
    .max(120, 'Cannot exceed 120 characters'),
  code: z
    .string()
    .max(120, 'Cannot exceed 120 characters')
    .nullish()
    .transform(v => (v?.trim() ? v : null)),
  category: z.enum(IngredientCategory, 'Please choose a category'),
  purchasePrice: z.number().positive('Price cannot be negative'),
  purchaseQty: z.number().positive('Please insert quantity'),
  baseUnit: z.enum(IngredientUnit).default('G'),
  wastePct: z
    .number()
    .min(0, 'Waste cannot be negative')
    .max(1, 'Waste cannot exceed 100%')
    .default(0),
  wasteSource: z
    .string()
    .max(500, 'Cannot exceed 500 characters')
    .nullish()
    .transform(v => (v?.trim() ? v : null)),
});

export const updateIngredientSchema = createIngredientSchema.extend({
  id: z.string().min(1, 'Ingredient id is required.'),
});

export const deleteIngredientSchema = z.object({
  workspaceSlug: z.string().min(1),
  id: z.string().min(1, 'Ingredient id is required.'),
});

export const ingredientSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Name is required')
    .max(120, 'Cannot exceed 120 characters'),
  code: z
    .string()
    .max(120, 'Cannot exceed 120 characters')
    .nullish()
    .transform(v => (v?.trim() ? v : null)),
  category: z.enum(IngredientCategory),
  purchasePrice: z.number().positive('Price cannot be negative'),
  purchaseQty: z.number().positive('Please insert quantity'),
  baseUnit: z.enum(IngredientUnit).default('G'),
  wastePct: z
    .number()
    .min(0, 'Waste cannot be negative')
    .max(1, 'Waste cannot exceed 100%')
    .default(0),
});
