import { Suspense } from 'react';

import { IngredientCategory } from '@/generated/prisma/enums';
import { requireWorkspaceMembership } from '@/lib/auth';

import { List } from './_components/list';
import { ListSkeleton } from './_components/list-skeleton';
import { Toolbar } from './_components/toolbar';

const IngredientsPage = async ({
  params,
  searchParams,
}: {
  params: Promise<{ w: string }>;
  searchParams: Promise<{ q?: string; category?: string }>;
}) => {
  const { w } = await params;
  const { q, category } = await searchParams;
  const { workspace } = await requireWorkspaceMembership(w);

  return (
    <div className='container-page space-y-4'>
      <Toolbar />
      <Suspense key={q ?? ''} fallback={<ListSkeleton />}>
        <List
          workspaceId={workspace.id}
          currency={workspace.currency}
          locale={workspace.locale}
          filter={{
            q,
            category:
              category && Object.hasOwn(IngredientCategory, category)
                ? (category as IngredientCategory)
                : undefined,
          }}
        />
      </Suspense>
    </div>
  );
};

export default IngredientsPage;
