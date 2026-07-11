'use client';

import { createContext, useContext } from 'react';

import { WorkspaceMembership } from '@/lib/auth';

const WorkspaceContext = createContext<WorkspaceMembership | null>(null);

export function WorkspaceProvider({
  value,
  children,
}: {
  value: WorkspaceMembership;
  children: React.ReactNode;
}) {
  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used inside <WorkspaceProvider>');
  }
  return ctx;
}
