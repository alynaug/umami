import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { requireWorkspaceMembership } from '@/lib/auth';
import { QueryProvider } from '@/providers/query-provider';
import { WorkspaceProvider } from '@/providers/workspace-provider';

import WorkspaceSidebar from './_components/workspace-sidebar';

async function WorkspaceLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ w: string }>;
}) {
  const { w } = await params;

  const membership = await requireWorkspaceMembership(w);

  return (
    <QueryProvider>
      <WorkspaceProvider value={membership}>
        <SidebarProvider>
          <WorkspaceSidebar />
          <SidebarInset className='border min-w-0'>{children}</SidebarInset>
        </SidebarProvider>
      </WorkspaceProvider>
    </QueryProvider>
  );
}

export default WorkspaceLayout;
