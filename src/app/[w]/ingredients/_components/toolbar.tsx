'use client';

import { Filter, Search } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDebouncedValue } from '@/hooks/use-debounced-value';

import { CreateDialog } from './create-dialog';

export const Toolbar = () => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const [q, setQ] = useState(() => params.get('q') ?? '');
  const debounced = useDebouncedValue(q, 200);

  useEffect(() => {
    const next = new URLSearchParams(window.location.search);
    if (debounced) next.set('q', debounced);
    else next.delete('q');
    router.replace(`${pathname}?${next}`, { scroll: false });
  }, [debounced, pathname, router]);

  return (
    <div className='flex justify-between'>
      <div className='flex items-center gap-2'>
        <Button variant='outline'>
          Filter <Filter />
        </Button>
        <div className='relative max-w-52'>
          <Search className='absolute left-3 top-1/2 -translate-y-1/2 size-4' />
          <Input
            className='pl-8'
            value={q}
            onChange={v => setQ(v.target.value)}
          />
        </div>
      </div>
      <div className='flex items-center gap-2'>
        <CreateDialog />
      </div>
    </div>
  );
};
