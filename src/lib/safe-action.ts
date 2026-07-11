import { createSafeActionClient } from 'next-safe-action';

import { db } from '@/lib/db';

import { createClient } from './supabase/server';

export const actionClient = createSafeActionClient({
  handleServerError: e => {
    console.error('Action error: ', e.message);
    return e.message;
  },
});

export const authClient = actionClient.use(async ({ next }) => {
  const supabase = await createClient();

  const user = await supabase.auth.getUser();
  if (!user || user.error) throw new Error('Unauthorized');

  return next({ ctx: { userId: user.data.user.id } });
});

export const workspaceClient = authClient.use(
  async ({ next, ctx, clientInput }) => {
    const { workspaceSlug } = (clientInput ?? {}) as { workspaceSlug?: string };
    if (!workspaceSlug) throw new Error('Missing workspace.');

    const workspace = await db.workspace.findUnique({
      where: { slug: workspaceSlug },
      include: {
        members: {
          where: { userId: ctx.userId },
          select: { role: true },
        },
      },
    });

    if (!workspace || workspace.members.length === 0)
      throw new Error('Workspace not found.');

    const { members, ...rest } = workspace;
    return next({
      ctx: { ...ctx, workspace: rest, role: members[0].role },
    });
  },
);
