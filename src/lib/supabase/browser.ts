import { createBrowserClient } from '@supabase/ssr';
import { env } from '@/lib/env/env';
import type { Database } from '@/types/database';

export function createClient() {
	return createBrowserClient<Database>(env.SUPABASE_URL, env.SUPABASE_ANON_KEY);
}
