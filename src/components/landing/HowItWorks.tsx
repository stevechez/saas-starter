import { Terminal } from '@/components/landing/Terminal';

const STEPS = [
	{
		number: '01',
		title: 'Create project',
		command: ['npx create-blueprintos my-app'],
	},
	{
		number: '02',
		title: 'Install dependencies',
		command: ['cd my-app', 'pnpm install'],
	},
	{
		number: '03',
		title: 'Run app',
		command: ['pnpm dev'],
	},
];

const RESULTS = [
	'Dashboard loads',
	'Auth system works',
	'Feature system is active',
	'Projects module included',
];

export function HowItWorks() {
	return (
		<section id="how-it-works" className="scroll-mt-14 border-b border-border px-6 py-20">
			<div className="mx-auto max-w-3xl">
				<h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
					From zero to working SaaS in 3 steps
				</h2>

				<div className="mt-10 flex flex-col gap-8">
					{STEPS.map((step) => (
						<div key={step.number} className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-6">
							<div className="flex items-center gap-3 sm:w-40 sm:shrink-0">
								<span className="font-mono text-sm text-muted-foreground">{step.number}</span>
								<span className="text-sm font-medium">{step.title}</span>
							</div>
							<Terminal lines={step.command} className="flex-1" />
						</div>
					))}
				</div>

				<div className="mt-10 border-t border-border pt-8">
					<p className="text-sm font-medium text-muted-foreground">Result</p>
					<ul className="mt-4 grid gap-3 sm:grid-cols-2">
						{RESULTS.map((result) => (
							<li key={result} className="text-sm text-foreground">
								{result}
							</li>
						))}
					</ul>
				</div>
			</div>
		</section>
	);
}
