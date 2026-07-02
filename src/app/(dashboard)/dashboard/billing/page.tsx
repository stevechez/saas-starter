import type { Metadata } from 'next';
import { BillingStatus } from '@/features/billing/components/billing-status';

export const metadata: Metadata = {
	title: 'Billing — SaaS Starter',
};

export default function BillingPage() {
	return (
		<div className="space-y-6">
			<div>
				<h1 className="text-2xl font-bold">Billing</h1>
				<p className="text-sm text-muted-foreground">
					Manage your organization&apos;s subscription.
				</p>
			</div>

			<BillingStatus />
		</div>
	);
}
