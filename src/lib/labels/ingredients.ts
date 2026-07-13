import { IngredientCategory, IngredientUnit } from '@/generated/prisma/client';

export const INGREDIENT_CATEGORY_LABEL: Record<IngredientCategory, string> = {
  PRODUCE: 'Produce',
  MEAT_AND_POULTRY: 'Meat & poultry',
  SEAFOOD: 'Seafood',
  DAIRY: 'Dairy',
  DRY_GOODS: 'Dry goods',
  CONDIMENTS: 'Condiments',
  SEASONING: 'Seasoning',
  OTHER: 'Other',
};

export const INGREDIENT_UNIT_LABEL: Record<IngredientUnit, string> = {
  ML: 'ml',
  L: 'L',
  MG: 'mg',
  G: 'g',
  KG: 'kg',
  PIECE: 'piece',
};
