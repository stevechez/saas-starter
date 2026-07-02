import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { publicEnv } from '@/lib/env/env';
import type { Database } from '@/types/database';

const PROTECTED_PREFIX = '/dashboard';
const AUTH_ROUTES = ['/login', '/signup'];

export async function middleware(request: NextRequest) {
	let response = NextResponse.next({ request });

	const supabase = createServerClient<Database>(
		publicEnv.SUPABASE_URL,
		publicEnv.SUPABASE_ANON_KEY,
		{
			cookies: {
				getAll: () => request.cookies.getAll(),
				setAll: cookiesToSet => {
					cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
					response = NextResponse.next({ request });
					cookiesToSet.forEach(({ name, value, options }) =>
						response.cookies.set(name, value, options),
					);
				},
			},
		},
	);

	// Always re-validate server-side: session cookies can be stale or forged.
	const {
		data: { user },
	} = await supabase.auth.getUser();

	const { pathname } = request.nextUrl;
	const isProtectedRoute = pathname.startsWith(PROTECTED_PREFIX);
	const isAuthRoute = AUTH_ROUTES.some(route => pathname.startsWith(route));

	if (isProtectedRoute && !user) {
		const redirectUrl = new URL('/login', request.url);
		redirectUrl.searchParams.set('next', pathname);
		return NextResponse.redirect(redirectUrl);
	}

	if (isAuthRoute && user) {
		return NextResponse.redirect(new URL('/dashboard', request.url));
	}

	return response;
}

export const config = {
	matcher: ['/dashboard/:path*', '/login', '/signup'],
};
