const RULES = [
	'Feature-based architecture',
	'Server-first Supabase patterns',
	'Predefined project structure',
	'CLI-driven initialization',
	'Opinionated system rules',
];

export function Solution() {
	return (
		<section className="border-b border-border px-6 py-20">
			<div className="mx-auto max-w-3xl">
				<h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
					A constrained system for building SaaS the same way every time.
				</h2>

				<p className="mt-4 max-w-xl text-muted-foreground">
					BlueprintOS removes SaaS setup complexity by enforcing a fixed set of rules for
					every generated application.
				</p>

				<ul className="mt-10 grid gap-4 sm:grid-cols-2">
					{RULES.map((rule) => (
						<li
							key={rule}
							className="rounded-lg border border-border px-4 py-3 text-sm text-foreground"
						>
							{rule}
						</li>
					))}
				</ul>

				<p className="mt-10 border-t border-border pt-8 text-lg font-medium">
					You don&apos;t design your SaaS architecture. You assemble it.
				</p>
			</div>
		</section>
	);
}
