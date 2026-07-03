'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import {
	createOrganizationSchema,
	inviteMemberSchema,
	renameOrganizationSchema,
} from '../validation/organization.schema';
import {
	ACTIVE_ORGANIZATION_COOKIE,
	createOrganization,
	deleteOrganization,
	getCurrentOrganization,
	getMembershipRole,
	getOrganizationMembers,
	getUserOrganizations,
	inviteMember,
	removeMember,
	renameOrganization,
} from '../services/organization.service';
import type { CurrentOrganization, Organization, OrganizationMember } from '../types/organization';

type ActionResult = { success: true } | { success: false; error: string };

async function requireUser() {
	const supabase = await createServerSupabaseClient();

	const {
		data: { user },
	} = await supabase.auth.getUser();

	if (!user) {
		redirect('/login');
	}

	return user;
}

export async function getCurrentOrganizationAction(): Promise<CurrentOrganization> {
	const user = await requireUser();
	const cookieStore = await cookies();
	const preferredOrganizationId = cookieStore.get(ACTIVE_ORGANIZATION_COOKIE)?.value;

	return getCurrentOrganization(user.id, user.email, preferredOrganizationId);
}

export async function createOrganizationAction(
	input: unknown,
): Promise<ActionResult & { organization?: Organization }> {
	const user = await requireUser();
	const parsed = createOrganizationSchema.safeParse(input);

	if (!parsed.success) {
		const firstIssue = parsed.error.issues[0];
		return { success: false, error: firstIssue?.message ?? 'Invalid organization name.' };
	}

	const organization = await createOrganization(user.id, parsed.data);

	const cookieStore = await cookies();
	cookieStore.set(ACTIVE_ORGANIZATION_COOKIE, organization.id, {
		httpOnly: true,
		sameSite: 'lax',
		path: '/',
		maxAge: 60 * 60 * 24 * 365,
	});

	revalidatePath('/dashboard');

	return { success: true, organization };
}

export async function switchOrganizationAction(organizationId: string): Promise<ActionResult> {
	const user = await requireUser();
	const organizations = await getUserOrganizations(user.id);

	if (!organizations.some(org => org.id === organizationId)) {
		return { success: false, error: "You don't have access to that organization." };
	}

	const cookieStore = await cookies();
	cookieStore.set(ACTIVE_ORGANIZATION_COOKIE, organizationId, {
		httpOnly: true,
		sameSite: 'lax',
		path: '/',
		maxAge: 60 * 60 * 24 * 365,
	});

	revalidatePath('/dashboard');

	return { success: true };
}

export async function getOrganizationMembersAction(
	organizationId: string,
): Promise<OrganizationMember[]> {
	const user = await requireUser();
	const role = await getMembershipRole(organizationId, user.id);

	if (!role) {
		redirect('/dashboard');
	}

	return getOrganizationMembers(organizationId);
}

export async function inviteMemberAction(
	organizationId: string,
	input: unknown,
): Promise<ActionResult> {
	const user = await requireUser();
	const parsed = inviteMemberSchema.safeParse(input);

	if (!parsed.success) {
		const firstIssue = parsed.error.issues[0];
		return { success: false, error: firstIssue?.message ?? 'Invalid invite details.' };
	}

	const role = await getMembershipRole(organizationId, user.id);

	if (role !== 'owner' && role !== 'admin') {
		return { success: false, error: 'Only owners and admins can invite members.' };
	}

	const result = await inviteMember(organizationId, parsed.data.email, parsed.data.role);

	if (result.success) {
		revalidatePath('/dashboard/organization');
	}

	return result;
}

export async function removeMemberAction(
	organizationId: string,
	membershipId: string,
): Promise<ActionResult> {
	const user = await requireUser();
	const role = await getMembershipRole(organizationId, user.id);

	if (role !== 'owner' && role !== 'admin') {
		return { success: false, error: 'Only owners and admins can remove members.' };
	}

	const result = await removeMember(membershipId);

	if (result.success) {
		revalidatePath('/dashboard/organization');
	}

	return result;
}

export async function renameOrganizationAction(
	organizationId: string,
	input: unknown,
): Promise<ActionResult> {
	const user = await requireUser();
	const parsed = renameOrganizationSchema.safeParse(input);

	if (!parsed.success) {
		const firstIssue = parsed.error.issues[0];
		return { success: false, error: firstIssue?.message ?? 'Invalid organization name.' };
	}

	const role = await getMembershipRole(organizationId, user.id);

	if (role !== 'owner' && role !== 'admin') {
		return { success: false, error: 'Only owners and admins can rename this organization.' };
	}

	await renameOrganization(organizationId, parsed.data.name);
	revalidatePath('/dashboard/organization');
	revalidatePath('/dashboard');

	return { success: true };
}

export async function deleteOrganizationAction(organizationId: string): Promise<ActionResult> {
	const user = await requireUser();
	const role = await getMembershipRole(organizationId, user.id);

	if (role !== 'owner') {
		return { success: false, error: 'Only the organization owner can delete it.' };
	}

	const result = await deleteOrganization(organizationId);

	if (!result.success) {
		return result;
	}

	const cookieStore = await cookies();
	cookieStore.delete(ACTIVE_ORGANIZATION_COOKIE);

	revalidatePath('/dashboard');
	redirect('/dashboard');
}
