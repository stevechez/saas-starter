import { z } from 'zod';

/**
 * Lemon Squeezy webhooks share one envelope shape across event types
 * (subscriptions, orders, customers, license keys). We only act on
 * `data.type === 'subscriptions'`, but validate the envelope generically
 * first and narrow afterwards — see the webhook route handler.
 */
export const lemonSqueezyWebhookSchema = z.object({
	meta: z.object({
		event_name: z.string(),
		custom_data: z.record(z.string(), z.unknown()).optional(),
	}),
	data: z.object({
		type: z.string(),
		id: z.string(),
		attributes: z.record(z.string(), z.unknown()),
	}),
});

export type LemonSqueezyWebhookPayload = z.infer<typeof lemonSqueezyWebhookSchema>;

/** Shape of `data.attributes` when `data.type === 'subscriptions'`. */
export const subscriptionAttributesSchema = z.object({
	customer_id: z.union([z.string(), z.number()]),
	order_id: z.union([z.string(), z.number()]).nullable().optional(),
	variant_id: z.union([z.string(), z.number()]),
	product_name: z.string().nullable().optional(),
	variant_name: z.string().nullable().optional(),
	status: z.enum(['on_trial', 'active', 'paused', 'past_due', 'unpaid', 'cancelled', 'expired']),
	renews_at: z.string().nullable().optional(),
	ends_at: z.string().nullable().optional(),
	trial_ends_at: z.string().nullable().optional(),
	urls: z
		.object({
			customer_portal: z.string().optional(),
			update_payment_method: z.string().optional(),
		})
		.optional(),
});

export type SubscriptionAttributes = z.infer<typeof subscriptionAttributesSchema>;
