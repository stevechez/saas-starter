import type { Metadata } from 'next';
import { getCurrentOrganizationAction, getOrganizationMembersAction } from '@/features/organizations/actions/organization.actions';
import { InviteMemberForm } from '@/features/organizations/components/invite-member-form';
import { MembersList } from '@/features/organizations/components/members-list';
import { RenameOrganizationForm } from '@/features/organizations/components/rename-organization-form';
import { DeleteOrganizationDialog } from '@/features/organizations/components/delete-organization-dialog';

export const metadata: Metadata = {
	title: 'Organization — SaaS Starter',
};

export default async function OrganizationPage() {
	const { organization, role } = await getCurrentOrganizationAction();
	const members = await getOrganizationMembersAction(organization.id);
	const canManage = role === 'owner' || role === 'admin';
	const isOwner = role === 'owner';

	return (
		<div className="space-y-6">
			<div>
				<h1 className="text-2xl font-bold">{organization.name}</h1>
				<p className="text-sm text-muted-foreground">
					Manage who has access to this organization.
				</p>
			</div>

			{canManage ? (
				<div className="space-y-2">
					<h2 className="text-sm font-medium">Invite a member</h2>
					<InviteMemberForm organizationId={organization.id} />
				</div>
			) : null}

			<div className="space-y-2">
				<h2 className="text-sm font-medium">
					Members <span className="text-muted-foreground">({members.length})</span>
				</h2>
				<MembersList organizationId={organization.id} members={members} currentUserRole={role} />
			</div>

			{canManage ? (
				<div className="space-y-2 border-t pt-6">
					<h2 className="text-sm font-medium">Organization name</h2>
					<RenameOrganizationForm organizationId={organization.id} currentName={organization.name} />
				</div>
			) : null}

			{isOwner ? (
				<div className="space-y-2 border-t pt-6">
					<h2 className="text-sm font-medium text-destructive">Danger zone</h2>
					<p className="text-sm text-muted-foreground">
						Deleting an organization removes its projects and every member&apos;s access.
					</p>
					<DeleteOrganizationDialog organizationId={organization.id} organizationName={organization.name} />
				</div>
			) : null}
		</div>
	);
}
