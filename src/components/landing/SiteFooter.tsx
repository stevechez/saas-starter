import Link from 'next/link';

export function SiteFooter() {
	return (
		<footer className="border-t border-border px-6 py-10">
			<div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 sm:flex-row">
				<p className="text-sm text-muted-foreground">
					© {new Date().getFullYear()} BuildRail Forge. All rights reserved.
				</p>
				<div className="flex items-center gap-6">
					<a
						href="https://github.com"
						target="_blank"
						rel="noreferrer"
						className="text-sm text-muted-foreground transition-colors hover:text-foreground"
					>
						GitHub
					</a>
					<Link
						href="/login"
						className="text-sm text-muted-foreground transition-colors hover:text-foreground"
					>
						Sign in
					</Link>
				</div>
			</div>
		</footer>
	);
}
