const ROWS = [
	{ boilerplate: 'Flexible architecture', blueprintos: 'Constrained architecture' },
	{ boilerplate: 'Developer decides structure', blueprintos: 'Structure is enforced' },
	{ boilerplate: 'Setup is manual', blueprintos: 'Setup is automated' },
	{ boilerplate: 'Many ways to build', blueprintos: 'One correct way' },
];

export function Philosophy() {
	return (
		<section id="philosophy" className="scroll-mt-14 border-b border-border px-6 py-20">
			<div className="mx-auto max-w-3xl">
				<h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
					Not a boilerplate. A system.
				</h2>

				<div className="mt-10 overflow-hidden rounded-lg border border-border">
					<div className="grid grid-cols-2 border-b border-border bg-muted/50 text-sm font-medium">
						<div className="px-4 py-3">Traditional boilerplates</div>
						<div className="border-l border-border px-4 py-3">BlueprintOS</div>
					</div>
					{ROWS.map((row) => (
						<div
							key={row.boilerplate}
							className="grid grid-cols-2 border-b border-border text-sm last:border-b-0"
						>
							<div className="px-4 py-3 text-muted-foreground">{row.boilerplate}</div>
							<div className="border-l border-border px-4 py-3 text-foreground">
								{row.blueprintos}
							</div>
						</div>
					))}
				</div>

				<p className="mt-10 border-t border-border pt-8 text-lg font-medium">
					BlueprintOS removes freedom in exchange for reliability.
				</p>
			</div>
		</section>
	);
}
