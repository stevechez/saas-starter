import Link from 'next/link';
import { Button } from '@/components/ui/button';

const NAV_LINKS = [
	{ label: 'How it works', href: '#how-it-works' },
	{ label: 'Features', href: '#features' },
	{ label: 'Philosophy', href: '#philosophy' },
];

export function SiteHeader() {
	return (
		<header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
			<div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
				<Link href="/" className="text-sm font-semibold tracking-tight">
					BlueprintOS
				</Link>

				<nav aria-label="Primary" className="hidden items-center gap-6 sm:flex">
					{NAV_LINKS.map((link) => (
						<a
							key={link.href}
							href={link.href}
							className="text-sm text-muted-foreground transition-colors hover:text-foreground"
						>
							{link.label}
						</a>
					))}
				</nav>

				<Button asChild size="sm">
					<Link href="/signup">Get BlueprintOS</Link>
				</Button>
			</div>
		</header>
	);
}
