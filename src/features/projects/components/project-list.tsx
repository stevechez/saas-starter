import { FolderKanban } from 'lucide-react';
import type { Project } from '../types/project';

type Props = {
	projects: Project[];
};

const dateFormatter = new Intl.DateTimeFormat('en-US', {
	dateStyle: 'medium',
});

export function ProjectList({ projects }: Props) {
	if (projects.length === 0) {
		return (
			<div className="flex flex-col items-center justify-center gap-2 rounded-md border border-dashed py-12 text-center">
				<FolderKanban className="size-8 text-muted-foreground" aria-hidden />
				<p className="text-sm font-medium">No projects yet</p>
				<p className="text-sm text-muted-foreground">
					Create your first project using the form above.
				</p>
			</div>
		);
	}

	return (
		<ul className="space-y-2">
			{projects.map(project => (
				<li key={project.id} className="rounded-md border p-3">
					<div className="font-medium">{project.name}</div>
					{project.description ? (
						<div className="text-sm text-muted-foreground">{project.description}</div>
					) : null}
					<div className="mt-1 text-xs text-muted-foreground">
						{project.created_at
							? `Created ${dateFormatter.format(new Date(project.created_at))}`
							: null}
					</div>
				</li>
			))}
		</ul>
	);
}
