import {
	LayoutTemplate,
	Database,
	ShieldCheck,
	PanelsTopLeft,
	FolderTree,
	FolderKanban,
	Terminal as TerminalIcon,
	Lock,
} from 'lucide-react';

const FEATURES = [
	{
		icon: LayoutTemplate,
		title: 'Next.js App Router structure',
		description: 'Routing, layouts, and metadata configured and ready to extend.',
	},
	{
		icon: Database,
		title: 'Supabase integration',
		description: 'Server-first data access with no client-side database calls.',
	},
	{
		icon: ShieldCheck,
		title: 'Auth system',
		description: 'A working session and route protection out of the box.',
	},
	{
		icon: PanelsTopLeft,
		title: 'AppShell layout system',
		description: 'Every authenticated route rendered inside a consistent shell.',
	},
	{
		icon: FolderTree,
		title: 'Feature-based architecture',
		description: 'Business logic organized into self-contained feature modules.',
	},
	{
		icon: FolderKanban,
		title: 'Projects module',
		description: 'A fully working reference implementation of the feature standard.',
	},
	{
		icon: TerminalIcon,
		title: 'CLI installer',
		description: 'One command clones, installs, and configures the application.',
	},
	{
		icon: Lock,
		title: 'Production-safe defaults',
		description: 'RLS, validation, and server boundaries enforced from the start.',
	},
];

export function Features() {
	return (
		<section id="features" className="scroll-mt-14 border-b border-border px-6 py-20">
			<div className="mx-auto max-w-3xl">
				<h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
					Everything you need to start building SaaS immediately
				</h2>

				<div className="mt-10 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
					{FEATURES.map((feature) => (
						<div key={feature.title} className="flex flex-col gap-2 bg-background px-5 py-5">
							<feature.icon className="size-5 text-muted-foreground" aria-hidden />
							<p className="mt-1 text-sm font-medium text-foreground">{feature.title}</p>
							<p className="text-sm text-muted-foreground">{feature.description}</p>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}
