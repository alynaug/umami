import { formatDistanceToNowStrict } from 'date-fns';
import { Utensils } from 'lucide-react';

import { Consumable, getConsumables } from '@/data/consumables';
import { cn } from '@/lib/utils';

import { DeleteButton } from './delete-button';
import { DetailDialog } from './detail-dialog';

const GRID_COLS = 'grid-cols-[minmax(100px,1fr)_1fr_90px_100px_20px]';

export const List = async ({
  workspaceId,
  currency,
  locale,
  q,
}: {
  workspaceId: string;
  currency: string;
  locale: string;
  q?: string;
}) => {
  const { items: consumables } = await getConsumables(workspaceId, { q });

  if (consumables.length === 0) {
    return (
      <div className='border border-dashed rounded-xl p-4 min-h-60 flex flex-col items-center justify-center gap-6'>
        <div className='border rounded-lg size-10 flex justify-center items-center'>
          <Utensils className='size-5' />
        </div>
        <div>
          <div className='text-center font-bold text-lg'>
            {q ? `No consumables match "${q}"` : 'No consumables yet'}
          </div>
          <div className='text-center text-muted-foreground text-sm max-w-sm'>
            {q
              ? 'Try a different name or code.'
              : 'Consumables are the building blocks of your recipes. Add one to get started.'}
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
          <div className='text-right'>Cost / unit</div>
          <div className='text-right'>Used in</div>
          <div className='text-right'>Updated</div>
          <div></div>
        </div>

        <ul className='divide-y'>
          {consumables.map(con => (
            <Item key={con.id} data={con} currency={currency} locale={locale} />
          ))}
        </ul>
      </div>
    </div>
  );
};

const Item = ({
  data,
  currency,
  locale,
}: {
  data: Consumable;
  currency: string;
  locale: string;
}) => {
  const { id, name, code, purchasePrice, purchaseQty, recipeCount, updatedAt } =
    data;

  const perUnit = purchaseQty > 0 ? purchasePrice / purchaseQty : 0;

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

      <div className='text-right tabular-nums'>
        <div className='font-medium'>
          {money.format(perUnit)}
          <span className='text-xs text-muted-foreground font-normal'>
            {' '}
            / piece
          </span>
        </div>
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
