function requireEnv(name: string): string {
	const value = process.env[name];
	if (!value) {
		throw new Error(`Missing environment variable: ${name}`);
	}
	return value;
}

export const env = {
	SUPABASE_URL: requireEnv('NEXT_PUBLIC_SUPABASE_URL'),
	SUPABASE_ANON_KEY: requireEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY'),
	SUPABASE_SERVICE_ROLE_KEY: requireEnv('SUPABASE_SERVICE_ROLE_KEY'),
	APP_URL: requireEnv('NEXT_PUBLIC_APP_URL'),
};
