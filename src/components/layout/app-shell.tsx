import { Sidebar } from '@/components/navigation/sidebar';
import { Header } from '@/components/navigation/header';
import type { Organization } from '@/features/organizations/types/organization';

type Props = {
	children: React.ReactNode;
	userEmail: string | null;
	currentOrganization: Organization;
	organizations: Organization[];
};

export function AppShell({ children, userEmail, currentOrganization, organizations }: Props) {
	return (
		<div className="flex h-screen overflow-hidden bg-background">
			{/* Sidebar (desktop only — see MobileNav for small screens) */}
			<Sidebar />

			{/* Main area */}
			<div className="flex min-w-0 flex-1 flex-col">
				<Header
					userEmail={userEmail}
					currentOrganization={currentOrganization}
					organizations={organizations}
				/>

				<main className="flex-1 overflow-y-auto bg-muted/30 p-6">
					<div className="mx-auto w-full max-w-5xl">{children}</div>
				</main>
			</div>
		</div>
	);
}
