import { createServerClient } from '@supabase/ssr';
import { type NextRequest, NextResponse } from 'next/server';

const PUBLIC_PATHS = ['/'];
const AUTH_PATHS = ['/login', '/signup'];

export async function updateSession(request: NextRequest) {
  const { pathname } = request.nextUrl;

  let supabaseResponse = NextResponse.next({
    request,
  });

  const isPublic = PUBLIC_PATHS.some(
    p => pathname === p || pathname.startsWith(`${p}/`),
  );

  if (isPublic) return supabaseResponse;

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
          Object.entries(headers).forEach(([key, value]) =>
            supabaseResponse.headers.set(key, value),
          );
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();
  const user = data?.claims;

  const isAuthPath = AUTH_PATHS.some(
    p => pathname === p || pathname.startsWith(`${p}/`),
  );

  if (!user && !isAuthPath) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';

    return NextResponse.redirect(url);
  }

  if (user && isAuthPath) {
    const slug = user.user_metadata?.workspace_slug as string | undefined;
    const url = request.nextUrl.clone();
    url.pathname = slug ? `/${slug}` : '/';
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
