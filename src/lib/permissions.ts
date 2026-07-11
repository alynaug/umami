import { WorkspaceRole } from '@/generated/prisma/client';

export function requireRole(
  role: WorkspaceRole,
  allowed: WorkspaceRole[],
): void {
  if (!allowed.includes(role))
    throw new Error("You don't have permission for this action.");
}
