import Link from 'next/link';
import { Button } from '@/components/ui/button';

export function CTA() {
	return (
		<section className="px-6 py-24">
			<div className="mx-auto flex max-w-2xl flex-col items-center gap-6 text-center">
				<h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
					Start building SaaS without rebuilding the foundation
				</h2>

				<div className="flex flex-col gap-3 sm:flex-row">
					<Button asChild size="lg">
						<Link href="/signup">Get BlueprintOS</Link>
					</Button>
					<Button asChild variant="outline" size="lg">
						<Link href="/signup">Try CLI Install</Link>
					</Button>
				</div>
			</div>
		</section>
	);
}
