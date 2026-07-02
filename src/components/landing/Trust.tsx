import { Check } from 'lucide-react';

const GUARANTEES = [
	'No broken installs (design goal)',
	'No missing configuration steps',
	'No unclear architecture decisions',
	'No guessing Supabase structure',
	'No manual wiring required',
];

export function Trust() {
	return (
		<section className="border-b border-border px-6 py-20">
			<div className="mx-auto max-w-3xl">
				<h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
					Built for predictable outcomes
				</h2>

				<ul className="mt-10 flex flex-col gap-4">
					{GUARANTEES.map((item) => (
						<li key={item} className="flex items-start gap-3">
							<Check className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
							<span className="text-muted-foreground">{item}</span>
						</li>
					))}
				</ul>

				<p className="mt-10 border-t border-border pt-8 text-lg font-medium">
					If it installs, it runs.
				</p>
			</div>
		</section>
	);
}
