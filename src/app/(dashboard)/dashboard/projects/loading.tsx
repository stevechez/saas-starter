export default function ProjectsLoading() {
	return (
		<div className="space-y-6">
			<div className="space-y-2">
				<div className="h-7 w-32 animate-pulse rounded-md bg-muted" />
				<div className="h-4 w-64 animate-pulse rounded-md bg-muted" />
			</div>

			<div className="space-y-3">
				<div className="h-9 w-full animate-pulse rounded-md bg-muted" />
				<div className="h-9 w-full animate-pulse rounded-md bg-muted" />
				<div className="h-9 w-28 animate-pulse rounded-md bg-muted" />
			</div>

			<div className="space-y-2">
				{Array.from({ length: 3 }).map((_, index) => (
					<div key={index} className="h-16 animate-pulse rounded-md border bg-muted/50" />
				))}
			</div>
		</div>
	);
}
