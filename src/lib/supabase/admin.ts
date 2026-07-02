import { createClient } from '@supabase/supabase-js';
import { env } from '@/lib/env/env';
import type { Database } from '@/types/database';

// Server-only. Bypasses Row Level Security — never import this from a
// Client Component or expose it to the browser.
export const supabaseAdmin = createClient<Database>(
	env.SUPABASE_URL,
	env.SUPABASE_SERVICE_ROLE_KEY,
	{
		auth: {
			autoRefreshToken: false,
			persistSession: false,
		},
	},
);
