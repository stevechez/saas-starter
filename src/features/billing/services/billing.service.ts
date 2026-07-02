import { createServerSupabaseClient } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { publicEnv } from '@/lib/env/env';
import { getLemonSqueezyConfig } from '../env';
import type { Subscription } from '../types/billing';
import type { SubscriptionAttributes } from '../validation/webhook.schema';

const LEMON_SQUEEZY_API_URL = 'https://api.lemonsqueezy.com/v1';

export async function getOrganizationSubscription(
	organizationId: string,
): Promise<Subscription | null> {
	const supabase = await createServerSupabaseClient();

	const { data, error } = await supabase
		.from('app_subscriptions')
		.select('*')
		.eq('organization_id', organizationId)
		.maybeSingle();

	if (error) throw error;

	return data;
}

/** Creates a Lemon Squeezy hosted checkout and returns its URL. */
export async function createCheckoutUrl(
	organizationId: string,
	userEmail: string | null | undefined,
): Promise<string> {
	const { apiKey, storeId, variantId } = getLemonSqueezyConfig();

	const response = await fetch(`${LEMON_SQUEEZY_API_URL}/checkouts`, {
		method: 'POST',
		headers: {
			Accept: 'application/vnd.api+json',
			'Content-Type': 'application/vnd.api+json',
			Authorization: `Bearer ${apiKey}`,
		},
		body: JSON.stringify({
			data: {
				type: 'checkouts',
				attributes: {
					checkout_data: {
						...(userEmail ? { email: userEmail } : {}),
						// Carried through to every webhook for this subscription via
						// meta.custom_data — this is how we map LS events back to a
						// specific organization without guessing.
						custom: { organization_id: organizationId },
					},
					product_options: {
						redirect_url: `${publicEnv.APP_URL}/dashboard/billing?checkout=success`,
					},
				},
				relationships: {
					store: { data: { type: 'stores', id: storeId } },
					variant: { data: { type: 'variants', id: variantId } },
				},
			},
		}),
	});

	if (!response.ok) {
		const errorBody = await response.text();
		throw new Error(`Lemon Squeezy checkout creation failed (${response.status}): ${errorBody}`);
	}

	const json = await response.json();
	const url = json?.data?.attributes?.url;

	if (typeof url !== 'string') {
		throw new Error('Lemon Squeezy checkout response did not include a URL.');
	}

	return url;
}

/**
 * Upserts the current subscription state for an organization. Used only by
 * the webhook handler, via the service-role client — this is the sole write
 * path for app_subscriptions (see the table's RLS policies).
 */
export async function upsertSubscriptionFromWebhook(
	organizationId: string,
	lemonSqueezySubscriptionId: string,
	attributes: SubscriptionAttributes,
): Promise<void> {
	const { error } = await supabaseAdmin.from('app_subscriptions').upsert(
		{
			organization_id: organizationId,
			lemon_squeezy_customer_id: String(attributes.customer_id),
			lemon_squeezy_subscription_id: lemonSqueezySubscriptionId,
			lemon_squeezy_order_id:
				attributes.order_id != null ? String(attributes.order_id) : null,
			variant_id: String(attributes.variant_id),
			product_name: attributes.product_name ?? null,
			variant_name: attributes.variant_name ?? null,
			status: attributes.status,
			renews_at: attributes.renews_at ?? null,
			ends_at: attributes.ends_at ?? null,
			trial_ends_at: attributes.trial_ends_at ?? null,
			customer_portal_url: attributes.urls?.customer_portal ?? null,
			update_payment_method_url: attributes.urls?.update_payment_method ?? null,
		},
		{ onConflict: 'organization_id' },
	);

	if (error) throw error;
}
