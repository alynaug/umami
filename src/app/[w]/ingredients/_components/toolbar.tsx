'use client';

import { ListFilter, Search, X } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { IngredientCategory } from '@/generated/prisma/enums';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { INGREDIENT_CATEGORY_LABEL } from '@/lib/labels/ingredients';

import { CreateDialog } from './create-dialog';

const FILTER_KEYS = ['category'] as const;

export const Toolbar = () => {
  const [filterOpen, setFilterOpen] = useState(false);

  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const [category, setCategoryState] = useState(
    () => params.get('category') ?? '',
  );

  const [q, setQ] = useState(() => params.get('q') ?? '');
  const debounced = useDebouncedValue(q, 200);

  const filterCount = [category].filter(Boolean).length;

  useEffect(() => {
    const next = new URLSearchParams(window.location.search);
    if (debounced) next.set('q', debounced);
    else next.delete('q');
    router.replace(`${pathname}?${next}`, { scroll: false });
  }, [debounced, pathname, router]);

  const setCategory = (value: string | null) => {
    setCategoryState(value ?? '');
    const next = new URLSearchParams(window.location.search);
    if (value) next.set('category', value);
    else next.delete('category');
    router.replace(`${pathname}?${next}`, { scroll: false });
  };

  const clearFilters = () => {
    setCategoryState('');
    const next = new URLSearchParams(window.location.search);
    FILTER_KEYS.forEach(k => next.delete(k));
    router.replace(`${pathname}?${next}`, { scroll: false });
    setFilterOpen(false);
  };

  return (
    <div className='flex justify-between'>
      <div className='flex items-center gap-2'>
        <div className='relative max-w-52'>
          <Search className='absolute left-3 top-1/2 -translate-y-1/2 size-4' />
          <Input
            className='pl-8 pr-8'
            value={q}
            onChange={v => setQ(v.target.value)}
          />
          {q && (
            <button
              type='button'
              aria-label='Clear search'
              onClick={() => setQ('')}
              className='absolute right-2 top-1/2 -translate-y-1/2 size-5 rounded-sm flex items-center justify-center text-muted-foreground hover:text-foreground'
            >
              <X className='size-4' />
            </button>
          )}
        </div>

        <Popover open={filterOpen} onOpenChange={setFilterOpen}>
          <PopoverTrigger
            render={
              <Button variant='outline'>
                Filter <ListFilter />
                {filterCount > 0 && (
                  <span className='text-[10px] size-4.5 rounded-full bg-destructive/50 flex justify-center items-center'>
                    {filterCount}
                  </span>
                )}
              </Button>
            }
          >
            Open Filter
          </PopoverTrigger>
          <PopoverContent align='start'>
            <PopoverHeader className='sr-only'>
              <PopoverTitle>Filter ingredients</PopoverTitle>
              <PopoverDescription>
                Narrow the ingredient list by category.
              </PopoverDescription>
            </PopoverHeader>
            <div>
              <Label>Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className='mt-3 w-full'>
                  <SelectValue placeholder='Select category'>
                    {(value: string) =>
                      value
                        ? INGREDIENT_CATEGORY_LABEL[value as IngredientCategory]
                        : 'All'
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value={null}>All</SelectItem>
                    {Object.entries(INGREDIENT_CATEGORY_LABEL).map(
                      ([key, value]) => (
                        <SelectItem key={key} value={key}>
                          {value}
                        </SelectItem>
                      ),
                    )}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            {filterCount > 0 && (
              <Button variant='ghost' className='w-full' onClick={clearFilters}>
                Clear filters
              </Button>
            )}
          </PopoverContent>
        </Popover>
      </div>

      <div className='flex items-center gap-2'>
        <CreateDialog />
      </div>
    </div>
  );
};
