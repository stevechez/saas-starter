import { cache } from 'react';
import { cookies } from 'next/headers';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import type {
	CurrentOrganization,
	Organization,
	OrganizationMember,
	OrganizationRole,
} from '../types/organization';
import type { CreateOrganizationInput } from '../validation/organization.schema';

/** Cookie that remembers which organization is "active" for a browser session. */
export const ACTIVE_ORGANIZATION_COOKIE = 'active_org_id';

function defaultOrganizationName(email: string | null | undefined): string {
	const localPart = email?.split('@')[0]?.trim();
	return `${localPart || 'Personal'}'s Workspace`;
}

/** Every organization the given user belongs to, oldest membership first. */
export async function getUserOrganizations(userId: string): Promise<Organization[]> {
	const supabase = await createServerSupabaseClient();

	const { data: memberships, error: membershipError } = await supabase
		.from('app_organization_members')
		.select('organization_id')
		.eq('user_id', userId)
		.order('created_at', { ascending: true });

	if (membershipError) throw membershipError;
	if (!memberships || memberships.length === 0) return [];

	const organizationIds = memberships.map(m => m.organization_id);

	const { data: organizations, error: organizationsError } = await supabase
		.from('app_organizations')
		.select('*')
		.in('id', organizationIds);

	if (organizationsError) throw organizationsError;

	// Preserve membership order (oldest first) rather than the query's order.
	const byId = new Map(organizations.map(org => [org.id, org]));
	return organizationIds.map(id => byId.get(id)).filter((org): org is Organization => Boolean(org));
}

export async function createOrganization(
	userId: string,
	input: CreateOrganizationInput,
): Promise<Organization> {
	const supabase = await createServerSupabaseClient();

	const { data: organization, error: orgError } = await supabase
		.from('app_organizations')
		.insert({ name: input.name, owner_id: userId })
		.select()
		.single();

	if (orgError) throw orgError;

	const { error: memberError } = await supabase
		.from('app_organization_members')
		.insert({ organization_id: organization.id, user_id: userId, role: 'owner' });

	if (memberError) {
		// Best-effort cleanup so we don't leave an orphaned, member-less org behind.
		await supabase.from('app_organizations').delete().eq('id', organization.id);
		throw memberError;
	}

	return organization;
}

/**
 * Guarantees the user has at least one organization, creating a personal one
 * if not. Wrapped in React's `cache()` so concurrent callers within the same
 * request (e.g. the dashboard layout and a page both resolving "current org"
 * in parallel) share a single in-flight call instead of racing to both
 * create a default organization.
 */
export const ensurePersonalOrganization = cache(
	async (userId: string, email: string | null | undefined): Promise<Organization[]> => {
		const organizations = await getUserOrganizations(userId);

		if (organizations.length > 0) return organizations;

		const created = await createOrganization(userId, { name: defaultOrganizationName(email) });
		return [created];
	},
);

/**
 * Resolves the "active" organization for the current request: honors the
 * preferred organization id (from a cookie) when the user is still a member
 * of it, otherwise falls back to their first organization.
 */
export async function getCurrentOrganization(
	userId: string,
	email: string | null | undefined,
	preferredOrganizationId: string | undefined,
): Promise<CurrentOrganization> {
	const organizations = await ensurePersonalOrganization(userId, email);

	const organization =
		organizations.find(org => org.id === preferredOrganizationId) ?? organizations[0];

	const supabase = await createServerSupabaseClient();
	const { data: membership, error } = await supabase
		.from('app_organization_members')
		.select('role')
		.eq('organization_id', organization.id)
		.eq('user_id', userId)
		.single();

	if (error) throw error;

	return { organization, organizations, role: membership.role };
}

/** Convenience wrapper for callers that only need the active organization id. */
export async function getActiveOrganizationId(
	userId: string,
	email: string | null | undefined,
): Promise<string> {
	const cookieStore = await cookies();
	const preferredOrganizationId = cookieStore.get(ACTIVE_ORGANIZATION_COOKIE)?.value;

	const { organization } = await getCurrentOrganization(userId, email, preferredOrganizationId);

	return organization.id;
}

export async function getMembershipRole(
	organizationId: string,
	userId: string,
): Promise<OrganizationRole | null> {
	const supabase = await createServerSupabaseClient();

	const { data, error } = await supabase
		.from('app_organization_members')
		.select('role')
		.eq('organization_id', organizationId)
		.eq('user_id', userId)
		.maybeSingle();

	if (error) throw error;

	return data?.role ?? null;
}

export async function getOrganizationMembers(organizationId: string): Promise<OrganizationMember[]> {
	const supabase = await createServerSupabaseClient();

	const { data: memberships, error } = await supabase
		.from('app_organization_members')
		.select('*')
		.eq('organization_id', organizationId)
		.order('created_at', { ascending: true });

	if (error) throw error;

	// Emails live in auth.users, which is only readable via the admin client.
	const members = await Promise.all(
		memberships.map(async membership => {
			const { data } = await supabaseAdmin.auth.admin.getUserById(membership.user_id);
			return { ...membership, email: data.user?.email ?? null };
		}),
	);

	return members;
}

type InviteResult =
	| { success: true }
	| { success: false; error: string };

export async function inviteMember(
	organizationId: string,
	email: string,
	role: Exclude<OrganizationRole, 'owner'>,
): Promise<InviteResult> {
	const supabase = await createServerSupabaseClient();

	const { data: targetUserId, error: lookupError } = await supabase.rpc('get_user_id_by_email', {
		lookup_email: email,
	});

	if (lookupError) throw lookupError;

	if (!targetUserId) {
		return { success: false, error: 'No account found for that email. They need to sign up first.' };
	}

	const { error: insertError } = await supabase
		.from('app_organization_members')
		.insert({ organization_id: organizationId, user_id: targetUserId, role });

	if (insertError) {
		if (insertError.code === '23505') {
			return { success: false, error: 'That person is already a member of this organization.' };
		}
		return { success: false, error: 'Could not add that member. Please try again.' };
	}

	return { success: true };
}

export async function renameOrganization(
	organizationId: string,
	name: string,
): Promise<Organization> {
	const supabase = await createServerSupabaseClient();

	const { data, error } = await supabase
		.from('app_organizations')
		.update({ name })
		.eq('id', organizationId)
		.select()
		.single();

	if (error) throw error;

	return data;
}

type DeleteResult =
	| { success: true }
	| { success: false; error: string };

// Statuses where Lemon Squeezy still considers the org a paying (or
// about-to-be-billed) customer. Deleting the org here would orphan that
// subscription — the customer keeps getting charged after losing access.
const BLOCKING_SUBSCRIPTION_STATUSES = new Set([
	'on_trial',
	'active',
	'paused',
	'past_due',
	'unpaid',
]);

export async function deleteOrganization(organizationId: string): Promise<DeleteResult> {
	const supabase = await createServerSupabaseClient();

	// Read directly rather than importing the billing feature: organizations
	// must stay removable-safe even when billing isn't installed, so this
	// checks the table directly instead of taking a dependency on another
	// feature module.
	const { data: subscription, error: subscriptionError } = await supabase
		.from('app_subscriptions')
		.select('status')
		.eq('organization_id', organizationId)
		.maybeSingle();

	if (subscriptionError) throw subscriptionError;

	if (subscription && BLOCKING_SUBSCRIPTION_STATUSES.has(subscription.status)) {
		return {
			success: false,
			error: 'This organization has an active subscription. Cancel billing before deleting it.',
		};
	}

	const { error: deleteError } = await supabase
		.from('app_organizations')
		.delete()
		.eq('id', organizationId);

	if (deleteError) {
		return { success: false, error: 'Could not delete the organization. Please try again.' };
	}

	return { success: true };
}

type RemoveResult =
	| { success: true }
	| { success: false; error: string };

export async function removeMember(membershipId: string): Promise<RemoveResult> {
	const supabase = await createServerSupabaseClient();

	const { data: membership, error: fetchError } = await supabase
		.from('app_organization_members')
		.select('role')
		.eq('id', membershipId)
		.single();

	if (fetchError) throw fetchError;

	if (membership.role === 'owner') {
		return { success: false, error: "The organization owner can't be removed." };
	}

	const { error: deleteError } = await supabase
		.from('app_organization_members')
		.delete()
		.eq('id', membershipId);

	if (deleteError) {
		return { success: false, error: 'Could not remove that member. Please try again.' };
	}

	return { success: true };
}
