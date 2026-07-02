import type { Tables, OrganizationRole } from '@/types/database';

export type Organization = Tables<'app_organizations'>;
export type OrganizationMembership = Tables<'app_organization_members'>;
export type { OrganizationRole };

export type OrganizationMember = OrganizationMembership & {
	email: string | null;
};

export type CurrentOrganization = {
	organization: Organization;
	organizations: Organization[];
	role: OrganizationRole;
};
