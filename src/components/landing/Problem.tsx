const PAIN_POINTS = [
	'Every project starts with the same architectural confusion',
	'Boilerplates still require decisions',
	'Setup breaks in unpredictable ways',
	'Supabase, auth, and structure always diverge across projects',
	'You lose days rebuilding the same foundation',
];

export function Problem() {
	return (
		<section className="border-b border-border px-6 py-20">
			<div className="mx-auto max-w-3xl">
				<h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
					SaaS development is not hard because of code — it&apos;s hard because of decisions.
				</h2>

				<ul className="mt-10 flex flex-col gap-4">
					{PAIN_POINTS.map((point) => (
						<li key={point} className="flex items-start gap-3 text-muted-foreground">
							<span
								aria-hidden
								className="mt-2.5 size-1.5 shrink-0 rounded-full bg-muted-foreground/50"
							/>
							<span>{point}</span>
						</li>
					))}
				</ul>

				<p className="mt-10 border-t border-border pt-8 text-lg font-medium">
					Developers don&apos;t need more code. They need fewer decisions.
				</p>
			</div>
		</section>
	);
}
