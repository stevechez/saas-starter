import { Terminal } from '@/components/landing/Terminal';

const STEPS = [
	'Clones a validated template',
	'Installs dependencies',
	'Configures environment',
	'Prepares Supabase structure',
	'Outputs a working SaaS shell',
];

export function CliExperience() {
	return (
		<section className="border-b border-border px-6 py-20">
			<div className="mx-auto max-w-3xl">
				<h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
					The entire system starts with one command
				</h2>

				<Terminal lines={['npx create-blueprintos my-app']} className="mt-8 max-w-md" />

				<p className="mt-8 text-sm font-medium text-muted-foreground">The CLI:</p>
				<ul className="mt-4 flex flex-col gap-3">
					{STEPS.map((step) => (
						<li key={step} className="flex items-start gap-3 text-sm text-foreground">
							<span
								aria-hidden
								className="mt-1.5 size-1.5 shrink-0 rounded-full bg-muted-foreground/50"
							/>
							<span>{step}</span>
						</li>
					))}
				</ul>
			</div>
		</section>
	);
}
