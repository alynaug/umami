import { notFound } from 'next/navigation';
import { cache } from 'react';

import { db } from '@/lib/db';
import { createClient } from '@/lib/supabase/server';

export const requireWorkspaceMembership = cache(async (slug: string) => {
  const supabase = await createClient();
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();
  if (!authUser) notFound();

  const workspace = await db.workspace.findUnique({
    where: { slug },
    include: {
      members: {
        where: { userId: authUser.id },
        select: { role: true, user: true },
      },
    },
  });

  if (!workspace || workspace.members.length === 0) notFound();

  const { members, ...rest } = workspace;
  return {
    user: members[0].user,
    role: members[0].role,
    workspace: rest,
  };
});

export type WorkspaceMembership = Awaited<
  ReturnType<typeof requireWorkspaceMembership>
>;
