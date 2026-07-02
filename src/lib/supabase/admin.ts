import { createClient } from '@supabase/supabase-js';
import { publicEnv, serverEnv } from '@/lib/env/env';
import type { Database } from '@/types/database';

// Server-only. Bypasses Row Level Security — never import this from a
// Client Component or expose it to the browser.
export const supabaseAdmin = createClient<Database>(
	publicEnv.SUPABASE_URL,
	serverEnv.SUPABASE_SERVICE_ROLE_KEY,
	{
		auth: {
			autoRefreshToken: false,
			persistSession: false,
		},
	},
);
