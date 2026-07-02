import { Building2, CreditCard, LayoutDashboard, Users, Settings, FolderKanban } from 'lucide-react';

export const navigation = [
	{
		label: 'Dashboard',
		href: '/dashboard',
		icon: LayoutDashboard,
	},
	{
		label: 'Projects',
		href: '/dashboard/projects',
		icon: FolderKanban,
	},
	{
		label: 'Organization',
		href: '/dashboard/organization',
		icon: Building2,
	},
	{
		label: 'Billing',
		href: '/dashboard/billing',
		icon: CreditCard,
	},
	{
		label: 'Users',
		href: '/dashboard/users',
		icon: Users,
	},
	{
		label: 'Settings',
		href: '/dashboard/settings',
		icon: Settings,
	},
];
