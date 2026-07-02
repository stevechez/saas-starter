'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { removeMemberAction } from '../actions/organization.actions';
import type { OrganizationMember, OrganizationRole } from '../types/organization';

type Props = {
	organizationId: string;
	members: OrganizationMember[];
	currentUserRole: OrganizationRole;
};

const roleLabel: Record<OrganizationRole, string> = {
	owner: 'Owner',
	admin: 'Admin',
	member: 'Member',
};

export function MembersList({ organizationId, members, currentUserRole }: Props) {
	const router = useRouter();
	const [isPending, startTransition] = useTransition();
	const canManage = currentUserRole === 'owner' || currentUserRole === 'admin';

	function handleRemove(membershipId: string) {
		startTransition(async () => {
			const result = await removeMemberAction(organizationId, membershipId);

			if (!result.success) {
				toast.error(result.error);
				return;
			}

			toast.success('Member removed.');
			router.refresh();
		});
	}

	return (
		<ul className="divide-y rounded-md border">
			{members.map(member => (
				<li key={member.id} className="flex items-center justify-between gap-4 p-3">
					<div className="min-w-0">
						<div className="truncate text-sm font-medium">{member.email ?? 'Unknown user'}</div>
						<div className="text-xs text-muted-foreground">{roleLabel[member.role]}</div>
					</div>

					{canManage && member.role !== 'owner' ? (
						<Button
							type="button"
							variant="outline"
							size="sm"
							disabled={isPending}
							onClick={() => handleRemove(member.id)}
						>
							Remove
						</Button>
					) : null}
				</li>
			))}
		</ul>
	);
}
