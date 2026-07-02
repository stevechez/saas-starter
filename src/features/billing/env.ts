/**
 * Deliberately separate from `@/lib/env/env`, which is evaluated eagerly at
 * module load and would take down the whole app if a variable were missing.
 * Billing must be a removable feature — these are only read (and only throw)
 * when a billing action actually runs.
 */
function requireEnv(name: string): string {
	const value = process.env[name];

	if (!value) {
		throw new Error(
			`Missing environment variable: ${name}. Billing is not configured — see .env.example.`,
		);
	}

	return value;
}

export function getLemonSqueezyConfig() {
	return {
		apiKey: requireEnv('LEMONSQUEEZY_API_KEY'),
		storeId: requireEnv('LEMONSQUEEZY_STORE_ID'),
		variantId: requireEnv('LEMONSQUEEZY_VARIANT_ID'),
	};
}

export function getLemonSqueezyWebhookSecret(): string {
	return requireEnv('LEMONSQUEEZY_WEBHOOK_SECRET');
}
