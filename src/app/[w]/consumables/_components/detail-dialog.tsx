'use client';

import { format } from 'date-fns';
import { CalendarClock, Clock, Pen, Trash, Utensils } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Consumable } from '@/data/consumables';

import { DeleteButton } from './delete-button';
import { EditDialog } from './edit-dialog';

export const DetailDialog = ({
  data,
  currency,
  locale,
}: {
  data: Consumable;
  currency: string;
  locale: string;
}) => {
  const money = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  });
  const formatDate = (date: Date) => format(date, 'MMM d, yyyy');

  const price = Number(data.purchasePrice);
  const perUnit = data.purchaseQty > 0 ? price / data.purchaseQty : 0;

  return (
    <Dialog>
      <DialogTrigger
        render={
          <button className='font-medium truncate hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors duration-150 text-left cursor-pointer'>
            {data.name}
          </button>
        }
      />

      <DialogContent className='sm:max-w-lg'>
        <DialogHeader>
          <div className='flex items-start justify-between gap-4'>
            <div className='min-w-0'>
              <DialogTitle>{data.name}</DialogTitle>
              <DialogDescription className='mt-3 -translate-x-1 flex gap-2 items-center'>
                {data.code && (
                  <span className='font-mono text-xs'>{data.code}</span>
                )}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <dl className='grid grid-cols-2 gap-x-6 gap-y-4 text-sm'>
          <div>
            <dt className='text-muted-foreground text-xs uppercase tracking-wide'>
              Purchase price
            </dt>
            <dd className='mt-1 font-medium tabular-nums'>
              {money.format(price)}
            </dd>
          </div>

          <div>
            <dt className='text-muted-foreground text-xs uppercase tracking-wide'>
              Purchase quantity
            </dt>
            <dd className='mt-1 font-medium tabular-nums'>
              {data.purchaseQty} {data.purchaseQty === 1 ? 'piece' : 'pieces'}
            </dd>
          </div>

          <div>
            <dt className='text-muted-foreground text-xs uppercase tracking-wide'>
              Cost / piece
            </dt>
            <dd className='mt-1 font-medium tabular-nums'>
              {money.format(perUnit)}{' '}
              <span className='text-muted-foreground font-normal'>/ piece</span>
            </dd>
          </div>
        </dl>

        <div className='border-t pt-4 space-y-2 text-sm'>
          <div className='flex items-center gap-2 text-muted-foreground'>
            <Utensils className='size-4' />
            <span>
              Used in{' '}
              <span className='font-medium text-foreground'>
                {data.recipeCount}
              </span>{' '}
              {data.recipeCount === 1 ? 'recipe item' : 'recipe items'}
            </span>
          </div>
          <div className='flex items-center gap-2 text-muted-foreground'>
            <CalendarClock className='size-4' />
            <span>Added {formatDate(new Date(data.createdAt))}</span>
          </div>
          <div className='flex items-center gap-2 text-muted-foreground'>
            <Clock className='size-4' />
            <span>Updated {formatDate(new Date(data.updatedAt))}</span>
          </div>
        </div>
        <DialogFooter>
          <EditDialog
            data={data}
            trigger={
              <Button variant='secondary' className='min-w-20'>
                <Pen />
                Edit
              </Button>
            }
          />
          <DeleteButton
            id={data.id}
            name={data.name}
            recipeCount={data.recipeCount}
            trigger={
              <Button variant='destructive'>
                <Trash />
                Delete
              </Button>
            }
          />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
