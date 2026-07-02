import type { Tables, SubscriptionStatus } from '@/types/database';

export type Subscription = Tables<'app_subscriptions'>;
export type { SubscriptionStatus };

const ENTITLED_STATUSES: SubscriptionStatus[] = ['on_trial', 'active', 'past_due'];

/**
 * Whether an organization currently has product access. `past_due` is
 * included deliberately — Lemon Squeezy keeps retrying payment for a period
 * before moving to `unpaid`/`cancelled`, and most SaaS products keep access
 * live during that grace window rather than cutting it off on the first
 * failed charge.
 */
export function isSubscriptionActive(subscription: Subscription | null): boolean {
	if (!subscription) return false;
	return ENTITLED_STATUSES.includes(subscription.status);
}
