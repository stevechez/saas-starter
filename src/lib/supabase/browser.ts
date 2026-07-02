import { createBrowserClient } from '@supabase/ssr';
import { publicEnv } from '@/lib/env/env';
import type { Database } from '@/types/database';

export function createClient() {
	return createBrowserClient<Database>(publicEnv.SUPABASE_URL, publicEnv.SUPABASE_ANON_KEY);
}
