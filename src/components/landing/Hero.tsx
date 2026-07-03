import Link from 'next/link';
import { ArrowRight, Code2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Terminal } from '@/components/landing/Terminal';

export function Hero() {
	return (
		<section className="border-b border-border px-6 py-24 sm:py-32">
			<div className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
				<span className="rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground">
					Forge <span className="text-muted-foreground/60">by BuildRail</span>
				</span>

				<h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
					Build production SaaS apps without making architectural decisions.
				</h1>

				<p className="max-w-xl text-lg text-muted-foreground text-balance">
					Forge is a deterministic development system that installs a working SaaS
					foundation in minutes using a single CLI command.
				</p>

				<div className="flex flex-col gap-3 sm:flex-row">
					<Button asChild size="lg">
						<Link href="/signup">
							Get Forge
							<ArrowRight className="size-4" />
						</Link>
					</Button>
					<Button asChild variant="outline" size="lg">
						<a href="https://github.com" target="_blank" rel="noreferrer">
							<Code2 className="size-4" />
							View GitHub
						</a>
					</Button>
				</div>
			</div>

			<div className="mx-auto mt-16 max-w-xl">
				<Terminal
					lines={['npx create-forge my-app', 'cd my-app', 'pnpm dev']}
					caption="You now have a working SaaS application."
				/>
			</div>
		</section>
	);
}
