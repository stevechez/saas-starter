import { NavLinks } from '@/components/navigation/nav-links';

export function Sidebar() {
	return (
		<aside className="hidden w-64 shrink-0 flex-col border-r p-4 md:flex">
			<div className="mb-6 text-lg font-semibold">SaaS Starter</div>
			<NavLinks />
		</aside>
	);
}
