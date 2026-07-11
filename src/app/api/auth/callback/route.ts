import { type NextRequest, NextResponse } from 'next/server';

import { db } from '@/lib/db';
import { createClient } from '@/lib/supabase/server';

// Email-confirmation / OAuth code exchange landing.
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const next = url.searchParams.get('next');

  if (!code) {
    return NextResponse.redirect(
      new URL('/login?error=auth_callback_failed', url),
    );
  }

  const supabase = await createClient();

  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(
    code,
  );
  if (exchangeError) {
    console.error('exchangeCodeForSession error:', exchangeError);
    return NextResponse.redirect(
      new URL('/login?error=auth_callback_failed', url),
    );
  }

  console.log({ next });
  if (next) return NextResponse.redirect(new URL(next, url));

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.redirect(
      new URL('/login?error=auth_callback_failed', url),
    );
  }

  const membership = await db.workspaceMember.findFirst({
    where: { userId: user.id },
    orderBy: { joinedAt: 'asc' },
    select: { workspace: { select: { slug: true } } },
  });

  if (!membership) return NextResponse.redirect(new URL('/', url));

  const slug = membership.workspace.slug;

  await supabase.auth.updateUser({
    data: { workspace_slug: slug },
  });

  return NextResponse.redirect(new URL(`/${slug}`, url));
}
