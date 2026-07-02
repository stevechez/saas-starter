import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme-toggle';
import { MobileNav } from '@/components/navigation/mobile-nav';
import { logoutAction } from '@/features/auth/actions/auth.actions';
import { OrgSwitcher } from '@/features/organizations/components/org-switcher';
import type { Organization } from '@/features/organizations/types/organization';

type Props = {
	userEmail: string | null;
	currentOrganization: Organization;
	organizations: Organization[];
};

export function Header({ userEmail, currentOrganization, organizations }: Props) {
	return (
		<header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-2 border-b bg-background px-4">
			<div className="flex min-w-0 items-center gap-2">
				<MobileNav />
				<OrgSwitcher organizations={organizations} currentOrganization={currentOrganization} />
			</div>

			<div className="flex items-center gap-3">
				{userEmail ? (
					<span className="hidden text-sm text-muted-foreground sm:inline">{userEmail}</span>
				) : null}

				<ThemeToggle />

				<form action={logoutAction}>
					<Button type="submit" variant="outline" size="sm">
						Log out
					</Button>
				</form>
			</div>
		</header>
	);
}
