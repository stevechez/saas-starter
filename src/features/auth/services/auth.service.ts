import { createServerSupabaseClient } from '@/lib/supabase/server';
import { publicEnv } from '@/lib/env/env';
import type { LoginInput, SignupInput } from '../validation/auth.schema';

export async function signInWithPassword({ email, password }: LoginInput) {
	const supabase = await createServerSupabaseClient();

	return supabase.auth.signInWithPassword({ email, password });
}

export async function signUpWithPassword({ email, password }: Omit<SignupInput, 'confirmPassword'>) {
	const supabase = await createServerSupabaseClient();

	return supabase.auth.signUp({
		email,
		password,
		options: {
			emailRedirectTo: `${publicEnv.APP_URL}/login`,
		},
	});
}

export async function signOut() {
	const supabase = await createServerSupabaseClient();

	return supabase.auth.signOut();
}

export async function getCurrentUser() {
	const supabase = await createServerSupabaseClient();

	const {
		data: { user },
	} = await supabase.auth.getUser();

	return user;
}
