import { createHmac, timingSafeEqual } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { getLemonSqueezyWebhookSecret } from '@/features/billing/env';
import {
	lemonSqueezyWebhookSchema,
	subscriptionAttributesSchema,
} from '@/features/billing/validation/webhook.schema';
import { upsertSubscriptionFromWebhook } from '@/features/billing/services/billing.service';

// Route Handler is the sanctioned exception here (see docs/API_GUIDELINES.md):
// external webhooks can't be Server Actions, and Lemon Squeezy needs a public
// URL with signature verification instead of a session.

function isValidSignature(rawBody: string, signatureHeader: string | null, secret: string): boolean {
	if (!signatureHeader) return false;

	const expected = createHmac('sha256', secret).update(rawBody).digest('hex');
	const expectedBuffer = Buffer.from(expected, 'utf8');
	const receivedBuffer = Buffer.from(signatureHeader, 'utf8');

	if (expectedBuffer.length !== receivedBuffer.length) return false;

	return timingSafeEqual(expectedBuffer, receivedBuffer);
}

export async function POST(request: NextRequest) {
	// Signature verification needs the exact raw bytes Lemon Squeezy signed —
	// must read as text before any JSON parsing.
	const rawBody = await request.text();
	const signature = request.headers.get('x-signature');

	let secret: string;
	try {
		secret = getLemonSqueezyWebhookSecret();
	} catch (error) {
		console.error(
			'Lemon Squeezy webhook received but LEMONSQUEEZY_WEBHOOK_SECRET is not configured.',
			error,
		);
		return NextResponse.json({ error: 'Webhook not configured' }, { status: 500 });
	}

	if (!isValidSignature(rawBody, signature, secret)) {
		return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
	}

	let json: unknown;
	try {
		json = JSON.parse(rawBody);
	} catch {
		return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
	}

	const parsed = lemonSqueezyWebhookSchema.safeParse(json);

	if (!parsed.success) {
		console.error('Lemon Squeezy webhook payload failed validation', parsed.error);
		return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
	}

	const { meta, data } = parsed.data;
	console.log(`Lemon Squeezy webhook received: ${meta.event_name} (${data.type}/${data.id})`);

	// Webhooks also fire for orders, customers, and license keys — this app
	// only persists subscription state. All subscription_* events (created,
	// updated, cancelled, resumed, expired, paused, unpaused, payment_*) carry
	// the full current subscription object, so one generic upsert handles all
	// of them without switching on the individual event name.
	if (data.type !== 'subscriptions') {
		return NextResponse.json({ received: true });
	}

	const organizationId = meta.custom_data?.organization_id;

	if (typeof organizationId !== 'string') {
		console.error('Lemon Squeezy subscription webhook missing custom_data.organization_id', meta);
		return NextResponse.json({ error: 'Missing organization_id in custom_data' }, { status: 400 });
	}

	const attributes = subscriptionAttributesSchema.safeParse(data.attributes);

	if (!attributes.success) {
		console.error('Lemon Squeezy subscription payload failed validation', attributes.error);
		return NextResponse.json({ error: 'Invalid subscription payload' }, { status: 400 });
	}

	try {
		await upsertSubscriptionFromWebhook(organizationId, data.id, attributes.data);
	} catch (error) {
		console.error('Failed to persist Lemon Squeezy subscription', error);
		return NextResponse.json({ error: 'Failed to persist subscription' }, { status: 500 });
	}

	return NextResponse.json({ received: true });
}
