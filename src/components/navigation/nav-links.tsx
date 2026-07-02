'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { navigation } from '@/config/navigation';
import { cn } from '@/lib/utils';

type Props = {
	onNavigate?: () => void;
};

export function NavLinks({ onNavigate }: Props) {
	const pathname = usePathname();

	return (
		<nav className="flex flex-col gap-1">
			{navigation.map(item => {
				const Icon = item.icon;
				const active = pathname === item.href;

				return (
					<Link
						key={item.href}
						href={item.href}
						onClick={onNavigate}
						aria-current={active ? 'page' : undefined}
						className={cn(
							'flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors',
							active
								? 'bg-primary text-primary-foreground'
								: 'text-foreground hover:bg-muted',
						)}
					>
						<Icon size={16} />
						{item.label}
					</Link>
				);
			})}
		</nav>
	);
}
