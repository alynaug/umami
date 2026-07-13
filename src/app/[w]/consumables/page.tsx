import { Suspense } from 'react';

import { requireWorkspaceMembership } from '@/lib/auth';

import { List } from './_components/list';
import { ListSkeleton } from './_components/list-skeleton';
import { Toolbar } from './_components/toolbar';

const ConsumablesPage = async ({
  params,
  searchParams,
}: {
  params: Promise<{ w: string }>;
  searchParams: Promise<{ q?: string }>;
}) => {
  const { w } = await params;
  const { q } = await searchParams;
  const { workspace } = await requireWorkspaceMembership(w);

  return (
    <div className='container-page space-y-4'>
      <Toolbar />
      <Suspense fallback={<ListSkeleton />}>
        <List
          workspaceId={workspace.id}
          currency={workspace.currency}
          locale={workspace.locale}
          q={q}
        />
      </Suspense>
    </div>
  );
};

export default ConsumablesPage;
