'use server';

import { redirect } from 'next/navigation';
import { loginSchema, signupSchema } from '../validation/auth.schema';
import { signInWithPassword, signUpWithPassword, signOut } from '../services/auth.service';
import type { ActionResult } from '../types/auth';

// Only follow same-origin, relative paths. `next` comes from a query param
// (round-tripped through proxy.ts) and must never be trusted as an absolute
// or protocol-relative URL — that would be an open redirect.
function isSafeRedirectPath(path: string): boolean {
	return path.startsWith('/') && !path.startsWith('//') && !path.includes('://');
}

export async function loginAction(input: unknown, next?: string): Promise<ActionResult> {
	const parsed = loginSchema.safeParse(input);

	if (!parsed.success) {
		return { success: false, error: 'Enter a valid email and password.' };
	}

	const { error } = await signInWithPassword(parsed.data);

	if (error) {
		return { success: false, error: 'Invalid email or password.' };
	}

	redirect(next && isSafeRedirectPath(next) ? next : '/dashboard');
}

export async function signupAction(input: unknown): Promise<ActionResult> {
	const parsed = signupSchema.safeParse(input);

	if (!parsed.success) {
		const firstIssue = parsed.error.issues[0];
		return { success: false, error: firstIssue?.message ?? 'Invalid signup details.' };
	}

	const { data, error } = await signUpWithPassword(parsed.data);

	if (error) {
		return { success: false, error: error.message };
	}

	if (data.session) {
		redirect('/dashboard');
	}

	return {
		success: true,
		message: 'Check your email to confirm your account before signing in.',
	};
}

export async function logoutAction(): Promise<void> {
	await signOut();
	redirect('/login');
}
