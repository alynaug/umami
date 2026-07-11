import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { requireWorkspaceMembership } from '@/lib/auth';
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
    <WorkspaceProvider value={membership}>
      <SidebarProvider>
        <WorkspaceSidebar />
        <SidebarInset className='border min-w-0'>{children}</SidebarInset>
      </SidebarProvider>
    </WorkspaceProvider>
  );
}

export default WorkspaceLayout;
