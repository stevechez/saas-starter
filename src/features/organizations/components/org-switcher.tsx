'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Building2, ChevronsUpDown, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { switchOrganizationAction } from '../actions/organization.actions';
import { CreateOrganizationDialog } from './create-organization-dialog';
import type { Organization } from '../types/organization';

type Props = {
	organizations: Organization[];
	currentOrganization: Organization;
};

export function OrgSwitcher({ organizations, currentOrganization }: Props) {
	const router = useRouter();
	const [isPending, startTransition] = useTransition();
	const [dialogOpen, setDialogOpen] = useState(false);

	function handleSwitch(organizationId: string) {
		if (organizationId === currentOrganization.id) return;

		startTransition(async () => {
			const result = await switchOrganizationAction(organizationId);

			if (!result.success) {
				toast.error(result.error);
				return;
			}

			router.refresh();
		});
	}

	return (
		<>
			<DropdownMenu>
				<DropdownMenuTrigger asChild>
					<Button
						type="button"
						variant="outline"
						size="sm"
						disabled={isPending}
						className="max-w-40 justify-between sm:max-w-56"
					>
						<span className="flex min-w-0 items-center gap-2">
							<Building2 className="size-4 shrink-0" aria-hidden />
							<span className="truncate">{currentOrganization.name}</span>
						</span>
						<ChevronsUpDown className="size-3.5 shrink-0 opacity-50" aria-hidden />
					</Button>
				</DropdownMenuTrigger>

				<DropdownMenuContent align="start" className="w-64">
					<DropdownMenuLabel>Organizations</DropdownMenuLabel>
					{organizations.map(org => (
						<DropdownMenuCheckboxItem
							key={org.id}
							checked={org.id === currentOrganization.id}
							onSelect={() => handleSwitch(org.id)}
						>
							<span className="truncate">{org.name}</span>
						</DropdownMenuCheckboxItem>
					))}

					<DropdownMenuSeparator />

					<DropdownMenuItem
						onSelect={event => {
							event.preventDefault();
							setDialogOpen(true);
						}}
					>
						<Plus className="size-4" aria-hidden />
						New organization
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>

			<CreateOrganizationDialog open={dialogOpen} onOpenChange={setDialogOpen} />
		</>
	);
}
