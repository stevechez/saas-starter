interface TerminalProps {
	lines: string[];
	caption?: string;
	className?: string;
}

export function Terminal({ lines, caption, className }: TerminalProps) {
	return (
		<div className={className}>
			<div className="overflow-hidden rounded-lg border border-border bg-card shadow-sm">
				<div className="flex items-center gap-1.5 border-b border-border px-4 py-3">
					<span className="size-2.5 rounded-full bg-muted-foreground/25" />
					<span className="size-2.5 rounded-full bg-muted-foreground/25" />
					<span className="size-2.5 rounded-full bg-muted-foreground/25" />
				</div>
				<div className="px-5 py-4 font-mono text-sm leading-relaxed">
					{lines.map((line) => (
						<div key={line} className="flex gap-2">
							<span className="select-none text-muted-foreground">$</span>
							<span className="text-foreground">{line}</span>
						</div>
					))}
				</div>
			</div>
			{caption ? (
				<p className="mt-3 text-sm text-muted-foreground">{caption}</p>
			) : null}
		</div>
	);
}
