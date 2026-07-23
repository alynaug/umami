import { formatDistanceToNowStrict } from 'date-fns';
import { Ham } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { getIngredients, Ingredient } from '@/data/ingredients';
import { IngredientCategory } from '@/generated/prisma/enums';
import {
  INGREDIENT_CATEGORY_LABEL,
  INGREDIENT_UNIT_LABEL,
} from '@/lib/labels/ingredients';
import { cn } from '@/lib/utils';

import { DeleteButton } from './delete-button';
import { DetailDialog } from './detail-dialog';

const GRID_COLS = 'grid-cols-[minmax(100px,1fr)_auto_1fr_70px_90px_100px_20px]';

export async function List({
  workspaceId,
  currency,
  locale,
  filter: { q, category },
}: {
  workspaceId: string;
  currency: string;
  locale: string;
  filter: { q?: string; category: IngredientCategory | undefined };
}) {
  const { items: ingredients } = await getIngredients(workspaceId, {
    q,
    category,
  });

  if (ingredients.length === 0) {
    return (
      <div className='border border-dashed rounded-xl p-4 min-h-60 flex flex-col items-center justify-center gap-6'>
        <div className='border rounded-lg size-10 flex justify-center items-center'>
          <Ham className='size-5' />
        </div>
        <div>
          <div className='text-center font-bold text-lg'>
            {q ? `No ingredients match "${q}"` : 'No ingredients yet'}
          </div>
          <div className='text-center text-muted-foreground text-sm max-w-sm'>
            {q
              ? 'Try a different name or code.'
              : 'Ingredients are the building blocks of your recipes. Add one to get started.'}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='border rounded-xl overflow-x-auto'>
      <div className='min-w-[820px]'>
        <div
          className={cn(
            'grid gap-4 px-4 py-2.5 text-xs uppercase tracking-wide text-muted-foreground bg-muted/40 border-b',
            GRID_COLS,
          )}
        >
          <div>Name</div>
          <div>Category</div>
          <div className='text-right'>Cost / usable unit</div>
          <div className='text-right'>Waste</div>
          <div className='text-right'>Used in</div>
          <div className='text-right'>Updated</div>
          <div></div>
        </div>

        <ul className='divide-y'>
          {ingredients.map(igd => (
            <Item key={igd.id} data={igd} currency={currency} locale={locale} />
          ))}
        </ul>
      </div>
    </div>
  );
}

const Item = ({
  data,
  currency,
  locale,
}: {
  data: Ingredient;
  currency: string;
  locale: string;
}) => {
  const {
    id,
    name,
    code,
    category,
    purchasePrice,
    purchaseQty,
    wastePct,
    baseUnit,
    recipeCount,
    updatedAt,
  } = data;

  const price = Number(purchasePrice);
  const unit = INGREDIENT_UNIT_LABEL[baseUnit];
  const rawPerUnit = purchaseQty > 0 ? price / purchaseQty : 0;
  const effectivePerUnit =
    wastePct > 0 && wastePct < 1 ? rawPerUnit / (1 - wastePct) : rawPerUnit;

  const money = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  });

  const updatedLabel = formatDistanceToNowStrict(new Date(updatedAt), {
    addSuffix: true,
  });

  return (
    <li
      className={cn(
        'group grid gap-4 px-4 py-3 items-center text-sm hover:bg-muted/40 transition-colors',
        GRID_COLS,
      )}
    >
      <div className='min-w-0'>
        <DetailDialog data={data} currency={currency} locale={locale} />
        {code && (
          <div className='text-xs text-muted-foreground font-mono truncate'>
            {code}
          </div>
        )}
      </div>

      <Badge variant='outline' className='text-muted-foreground font-normal'>
        {INGREDIENT_CATEGORY_LABEL[category]}
      </Badge>

      <div className='text-right tabular-nums'>
        <div className='font-medium'>
          {money.format(effectivePerUnit)}
          <span className='text-xs text-muted-foreground font-normal'>
            {' '}
            / {unit}
          </span>
        </div>
        {wastePct > 0 && wastePct < 1 && (
          <div className='text-xs text-muted-foreground'>
            {money.format(rawPerUnit)} raw
          </div>
        )}
      </div>

      <div className='text-right tabular-nums'>
        {wastePct > 0 ? (
          <span className='text-muted-foreground'>
            {(wastePct * 100).toFixed(0)}%
          </span>
        ) : (
          <span className='text-muted-foreground/60'>—</span>
        )}
      </div>

      <div className='text-right tabular-nums'>
        {recipeCount > 0 ? (
          <span>
            <span className='font-medium'>{recipeCount}</span>{' '}
            <span className='text-xs text-muted-foreground'>
              {recipeCount === 1 ? 'recipe' : 'recipes'}
            </span>
          </span>
        ) : (
          <span className='text-xs text-muted-foreground/60'>Unused</span>
        )}
      </div>

      <div className='text-right text-xs text-muted-foreground'>
        {updatedLabel}
      </div>

      <div className='opacity-0 group-hover:opacity-100 transition-opacity duration-200 ease-in flex items-center justify-end'>
        <DeleteButton id={id} name={name} recipeCount={recipeCount} />
      </div>
    </li>
  );
};
