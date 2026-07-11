import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

const GRID_COLS =
  'grid-cols-[minmax(140px,1.4fr)_110px_minmax(130px,1fr)_70px_90px_100px_20px]';

export function ListSkeleton() {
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
          {Array.from({ length: 6 }).map((_, i) => (
            <li
              key={i}
              className={cn(
                'grid gap-4 px-4 py-3 items-center',
                GRID_COLS,
              )}
            >
              <div className='space-y-1.5 min-w-0'>
                <Skeleton className='h-4 w-40' />
                <Skeleton className='h-3 w-24' />
              </div>

              <Skeleton className='h-5 w-20 rounded-full' />

              <div className='space-y-1 justify-self-end w-28'>
                <Skeleton className='h-4 w-full' />
                <Skeleton className='h-3 w-16 ml-auto' />
              </div>

              <Skeleton className='h-4 w-8 justify-self-end' />

              <Skeleton className='h-4 w-20 justify-self-end' />

              <Skeleton className='h-3 w-16 justify-self-end' />

              <div />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
