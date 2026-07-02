import { createServerSupabaseClient } from '@/lib/supabase/server';
import type { CreateProjectInput } from '../validation/project.schema';
import type { Project } from '../types/project';

export async function getProjects(organizationId: string): Promise<Project[]> {
	const supabase = await createServerSupabaseClient();

	const { data, error } = await supabase
		.from('app_projects')
		.select('*')
		.eq('organization_id', organizationId)
		.order('created_at', { ascending: false });

	if (error) throw error;

	return data;
}

export async function createProject(
	organizationId: string,
	userId: string,
	input: CreateProjectInput,
): Promise<Project> {
	const supabase = await createServerSupabaseClient();

	const { data, error } = await supabase
		.from('app_projects')
		.insert({
			organization_id: organizationId,
			user_id: userId,
			name: input.name,
			description: input.description ?? null,
		})
		.select()
		.single();

	if (error) throw error;

	return data;
}
