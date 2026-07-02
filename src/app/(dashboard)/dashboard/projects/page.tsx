import type { Metadata } from 'next';
import { ProjectList } from '@/features/projects/components/project-list';
import { ProjectForm } from '@/features/projects/components/project-form';
import { getProjectsAction } from '@/features/projects/actions/project.actions';

export const metadata: Metadata = {
	title: 'Projects — SaaS Starter',
};

export default async function ProjectsPage() {
	const projects = await getProjectsAction();

	return (
		<div className="space-y-6">
			<div>
				<h1 className="text-2xl font-bold">Projects</h1>
				<p className="text-sm text-muted-foreground">
					Create and track the projects owned by your account.
				</p>
			</div>

			<ProjectForm />

			<ProjectList projects={projects} />
		</div>
	);
}
