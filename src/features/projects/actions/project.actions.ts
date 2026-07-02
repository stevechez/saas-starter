'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createProjectSchema, type CreateProjectInput } from '../validation/project.schema';
import { createProject, getProjects } from '../services/project.service';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getActiveOrganizationId } from '@/features/organizations/services/organization.service';
import type { Project } from '../types/project';

type ActionResult =
	| { success: true; project: Project }
	| { success: false; error: string };

async function requireCurrentContext(): Promise<{ userId: string; organizationId: string }> {
	const supabase = await createServerSupabaseClient();

	const {
		data: { user },
	} = await supabase.auth.getUser();

	if (!user) {
		redirect('/login');
	}

	// Resolved server-side from the active-organization cookie + membership —
	// never trust an organization id supplied directly by the client.
	const organizationId = await getActiveOrganizationId(user.id, user.email);

	return { userId: user.id, organizationId };
}

export async function getProjectsAction(): Promise<Project[]> {
	const { organizationId } = await requireCurrentContext();

	return getProjects(organizationId);
}

export async function createProjectAction(input: CreateProjectInput): Promise<ActionResult> {
	const { userId, organizationId } = await requireCurrentContext();

	const parsed = createProjectSchema.safeParse(input);

	if (!parsed.success) {
		const firstIssue = parsed.error.issues[0];
		return { success: false, error: firstIssue?.message ?? 'Invalid project details.' };
	}

	try {
		const project = await createProject(organizationId, userId, parsed.data);
		revalidatePath('/dashboard/projects');
		return { success: true, project };
	} catch {
		return { success: false, error: 'Could not create the project. Please try again.' };
	}
}
