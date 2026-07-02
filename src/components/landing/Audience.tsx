const FOR = ['Indie hackers', 'Solo founders', 'Agency developers', 'SaaS builders tired of re-architecting apps'];

const NOT_FOR = ['Beginners learning React', 'Hobby projects', 'Experimental coding'];

export function Audience() {
	return (
		<section className="border-b border-border px-6 py-20">
			<div className="mx-auto max-w-3xl">
				<h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
					Built for builders who want to ship SaaS fast
				</h2>

				<div className="mt-10 grid gap-8 sm:grid-cols-2">
					<div>
						<p className="text-sm font-medium text-foreground">For</p>
						<ul className="mt-4 flex flex-col gap-3">
							{FOR.map((item) => (
								<li key={item} className="text-sm text-muted-foreground">
									{item}
								</li>
							))}
						</ul>
					</div>
					<div>
						<p className="text-sm font-medium text-foreground">Not for</p>
						<ul className="mt-4 flex flex-col gap-3">
							{NOT_FOR.map((item) => (
								<li key={item} className="text-sm text-muted-foreground">
									{item}
								</li>
							))}
						</ul>
					</div>
				</div>
			</div>
		</section>
	);
}
