import { Ham } from 'lucide-react';

import { getIngredients } from '@/data/ingredients';
import { requireWorkspaceMembership } from '@/lib/auth';
import {
  INGREDIENT_CATEGORY_LABEL,
  INGREDIENT_UNIT_LABEL,
} from '@/lib/labels/ingredients';

import { Toolbar } from './_components/toolbar';

const IngredientsPage = async ({
  params,
}: {
  params: Promise<{ w: string }>;
}) => {
  const { w } = await params;
  const { workspace } = await requireWorkspaceMembership(w);
  const ingredients = await getIngredients(workspace.id);

  const money = new Intl.NumberFormat(workspace.locale, {
    style: 'currency',
    currency: workspace.currency,
  });

  return (
    <div className='container-page space-y-4'>
      <Toolbar slug={w} />

      {ingredients.length === 0 ? (
        <div className='border border-dashed rounded-xl p-4 min-h-60 flex flex-col items-center justify-center gap-6'>
          <div className='border rounded-lg size-10 flex justify-center items-center'>
            <Ham className='size-5' />
          </div>
          <div>
            <div className='text-center font-bold text-lg'>
              No ingredients yet
            </div>
            <div className='text-center text-muted-foreground text-sm max-w-sm'>
              Ingredients are the building blocks of your recipes. Add one to
              get started.
            </div>
          </div>
        </div>
      ) : (
        <div className='border rounded-xl overflow-hidden'>
          <div className='hidden md:grid grid-cols-[minmax(0,1fr)_140px_120px_100px_140px] gap-4 px-4 py-2.5 text-xs uppercase tracking-wide text-muted-foreground bg-muted/40 border-b'>
            <div>Name</div>
            <div>Category</div>
            <div className='text-right'>Purchase</div>
            <div className='text-right'>Waste</div>
            <div className='text-right'>Cost / unit</div>
          </div>

          <ul className='divide-y'>
            {ingredients.map(igd => {
              const price = Number(igd.purchasePrice);
              const perUnit = igd.purchaseQty > 0 ? price / igd.purchaseQty : 0;
              const unit = INGREDIENT_UNIT_LABEL[igd.baseUnit];

              return (
                <li
                  key={igd.id}
                  className='md:grid md:grid-cols-[minmax(0,1fr)_140px_120px_100px_140px] gap-4 px-4 py-3 items-center text-sm hover:bg-muted/40 transition-colors'
                >
                  <div className='min-w-0'>
                    <div className='font-medium truncate'>{igd.name}</div>
                    {igd.code && (
                      <div className='text-xs text-muted-foreground font-mono truncate'>
                        {igd.code}
                      </div>
                    )}
                  </div>

                  <div>
                    <span className='inline-flex items-center rounded-full border border-border bg-background px-2 py-0.5 text-xs text-muted-foreground'>
                      {INGREDIENT_CATEGORY_LABEL[igd.category]}
                    </span>
                  </div>

                  <div className='text-right tabular-nums'>
                    <div>{money.format(price)}</div>
                    <div className='text-xs text-muted-foreground'>
                      / {igd.purchaseQty} {unit}
                    </div>
                  </div>

                  <div className='text-right tabular-nums text-muted-foreground'>
                    {igd.wastePct > 0
                      ? `${(igd.wastePct * 100).toFixed(0)}%`
                      : '—'}
                  </div>

                  <div className='text-right tabular-nums font-medium'>
                    {money.format(perUnit)}
                    <span className='text-xs text-muted-foreground font-normal'>
                      {' '}
                      / {unit}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
};

export default IngredientsPage;
