import z from 'zod';

export const createConsumableSchema = z.object({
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
  purchasePrice: z.number().positive('Price cannot be negative'),
  purchaseQty: z
    .number()
    .int('Quantity must be a whole number')
    .positive('Please insert quantity'),
});

export const updateConsumableSchema = createConsumableSchema.extend({
  id: z.string().min(1, 'Consumable id is required.'),
});

export const deleteConsumableSchema = z.object({
  workspaceSlug: z.string().min(1),
  id: z.string().min(1, 'Consumable id is required.'),
});
