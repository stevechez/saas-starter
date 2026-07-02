import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { getSubscriptionAction, createCheckoutAction } from '../actions/billing.actions';
import { isSubscriptionActive } from '../types/billing';
import type { SubscriptionStatus } from '../types/billing';

const statusLabel: Record<SubscriptionStatus, string> = {
	on_trial: 'On trial',
	active: 'Active',
	paused: 'Paused',
	past_due: 'Past due',
	unpaid: 'Unpaid',
	cancelled: 'Cancelled',
	expired: 'Expired',
};

export async function BillingStatus() {
	const { subscription, canManageBilling } = await getSubscriptionAction();
	const active = isSubscriptionActive(subscription);

	return (
		<div className="space-y-4 rounded-md border p-4">
			<div className="flex items-center justify-between gap-4">
				<div>
					<div className="text-sm text-muted-foreground">Plan</div>
					<div className="font-medium">
						{subscription ? (subscription.product_name ?? 'Pro') : 'Free'}
					</div>
				</div>

				<span
					className={cn(
						'rounded-full px-2.5 py-1 text-xs font-medium',
						active ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground',
					)}
				>
					{subscription ? (statusLabel[subscription.status] ?? subscription.status) : 'No subscription'}
				</span>
			</div>

			{subscription?.renews_at ? (
				<p className="text-sm text-muted-foreground">
					{subscription.status === 'cancelled' ? 'Access ends' : 'Renews'}{' '}
					{new Date(subscription.renews_at).toLocaleDateString()}
				</p>
			) : null}

			{!canManageBilling ? (
				<p className="text-sm text-muted-foreground">
					Only the organization owner or an admin can manage billing.
				</p>
			) : subscription?.customer_portal_url ? (
				<Button asChild variant="outline" size="sm">
					<a href={subscription.customer_portal_url} target="_blank" rel="noopener noreferrer">
						Manage billing
					</a>
				</Button>
			) : (
				<form action={createCheckoutAction}>
					<Button type="submit" size="sm">
						Upgrade to Pro
					</Button>
				</form>
			)}
		</div>
	);
}
