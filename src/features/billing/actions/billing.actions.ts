'use server';

import { redirect } from 'next/navigation';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import {
	getActiveOrganizationId,
	getMembershipRole,
} from '@/features/organizations/services/organization.service';
import { createCheckoutUrl, getOrganizationSubscription } from '../services/billing.service';
import type { Subscription } from '../types/billing';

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

export async function getSubscriptionAction(): Promise<{
	subscription: Subscription | null;
	canManageBilling: boolean;
}> {
	const user = await requireUser();
	const organizationId = await getActiveOrganizationId(user.id, user.email);
	const role = await getMembershipRole(organizationId, user.id);

	const subscription = await getOrganizationSubscription(organizationId);

	return { subscription, canManageBilling: role === 'owner' || role === 'admin' };
}

/** Bound directly to a `<form action={createCheckoutAction}>` — redirects to Lemon Squeezy. */
export async function createCheckoutAction(): Promise<void> {
	const user = await requireUser();
	const organizationId = await getActiveOrganizationId(user.id, user.email);
	const role = await getMembershipRole(organizationId, user.id);

	if (role !== 'owner' && role !== 'admin') {
		throw new Error('Only owners and admins can manage billing.');
	}

	const checkoutUrl = await createCheckoutUrl(organizationId, user.email);

	redirect(checkoutUrl);
}
