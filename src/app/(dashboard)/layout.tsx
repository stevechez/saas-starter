import { AppShell } from '@/components/layout/app-shell';
import { getCurrentUser } from '@/features/auth/services/auth.service';
import { getCurrentOrganizationAction } from '@/features/organizations/actions/organization.actions';

export default async function DashboardLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const user = await getCurrentUser();
	const { organization, organizations } = await getCurrentOrganizationAction();

	return (
		<AppShell
			userEmail={user?.email ?? null}
			currentOrganization={organization}
			organizations={organizations}
		>
			{children}
		</AppShell>
	);
}
