import { Filter, Grid2X2, Plus, Search, TextAlignJustify } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

export const Toolbar = ({ slug }: { slug: string }) => {
  return (
    <div className='flex justify-between'>
      <div className='flex items-center gap-2'>
        <Button variant='outline'>
          Filter <Filter />
        </Button>
        <div className='relative max-w-52'>
          <Search className='absolute left-3 top-1/2 -translate-y-1/2 size-4' />
          <Input className='pl-8' />
        </div>
      </div>
      <div className='flex items-center gap-2'>
        <Button
          nativeButton={false}
          render={
            <Link href={`/${slug}/recipes/new`}>
              New <Plus />
            </Link>
          }
        />
        <Tabs defaultValue='grid'>
          <TabsList>
            <TabsTrigger value='grid'>
              <Grid2X2 />
            </TabsTrigger>
            <TabsTrigger value='list'>
              <TextAlignJustify />
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
    </div>
  );
};
