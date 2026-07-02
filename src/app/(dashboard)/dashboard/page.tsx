import type { Metadata } from 'next';
import { getProjectsAction } from '@/features/projects/actions/project.actions';

export const metadata: Metadata = {
	title: 'Dashboard — SaaS Starter',
};

export default async function DashboardPage() {
	const projects = await getProjectsAction();

	return (
		<div className="space-y-4">
			<h1 className="text-2xl font-bold">Dashboard</h1>

			<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
				<div className="rounded-lg border p-4">
					<div className="text-sm text-muted-foreground">Total Projects</div>
					<div className="text-2xl font-semibold">{projects.length}</div>
				</div>
				<div className="rounded-lg border p-4">
					<div className="text-sm text-muted-foreground">Team Members</div>
					<div className="text-2xl font-semibold">—</div>
				</div>
				<div className="rounded-lg border p-4">
					<div className="text-sm text-muted-foreground">Plan</div>
					<div className="text-2xl font-semibold">Free</div>
				</div>
			</div>
		</div>
	);
}
