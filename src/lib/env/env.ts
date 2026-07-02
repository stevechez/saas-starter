function required(name: string, value: string | undefined): string {
	if (!value) {
		throw new Error(`Missing environment variable: ${name}`);
	}
	return value;
}

/**
 * Public, browser-safe environment variables.
 *
 * Safe to import from Client Components. Each key reads `process.env.X`
 * as a literal member expression (not a dynamic lookup) so Next.js can
 * statically inline the value into the client bundle at build time.
 */
export const publicEnv = {
	SUPABASE_URL: required('NEXT_PUBLIC_SUPABASE_URL', process.env.NEXT_PUBLIC_SUPABASE_URL),
	SUPABASE_ANON_KEY: required(
		'NEXT_PUBLIC_SUPABASE_ANON_KEY',
		process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
	),
	APP_URL: required('NEXT_PUBLIC_APP_URL', process.env.NEXT_PUBLIC_APP_URL),
};

/**
 * Server-only environment variables.
 *
 * Never import this from a Client Component or a file reachable from one —
 * these values (e.g. the Supabase service role key) must never reach the
 * browser bundle.
 */
export const serverEnv = {
	SUPABASE_SERVICE_ROLE_KEY: required(
		'SUPABASE_SERVICE_ROLE_KEY',
		process.env.SUPABASE_SERVICE_ROLE_KEY,
	),
};
