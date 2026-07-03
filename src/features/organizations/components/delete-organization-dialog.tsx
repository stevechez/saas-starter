'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '@/components/ui/dialog';
import { deleteOrganizationAction } from '../actions/organization.actions';

type Props = {
	organizationId: string;
	organizationName: string;
};

export function DeleteOrganizationDialog({ organizationId, organizationName }: Props) {
	const [open, setOpen] = useState(false);
	const [confirmText, setConfirmText] = useState('');
	const [isPending, startTransition] = useTransition();

	const canConfirm = confirmText.trim() === organizationName;

	function handleDelete() {
		startTransition(async () => {
			const result = await deleteOrganizationAction(organizationId);

			// A successful delete redirects server-side and never resolves here.
			if (result && !result.success) {
				toast.error(result.error);
			}
		});
	}

	return (
		<Dialog
			open={open}
			onOpenChange={next => {
				setOpen(next);
				if (!next) setConfirmText('');
			}}
		>
			<DialogTrigger asChild>
				<Button type="button" variant="destructive">
					Delete organization
				</Button>
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Delete {organizationName}?</DialogTitle>
					<DialogDescription>
						This permanently deletes the organization, its projects, and its members&apos;
						access. This can&apos;t be undone.
					</DialogDescription>
				</DialogHeader>

				<div className="space-y-2">
					<Label htmlFor="delete-confirm">
						Type <span className="font-medium text-foreground">{organizationName}</span> to
						confirm
					</Label>
					<Input
						id="delete-confirm"
						value={confirmText}
						onChange={event => setConfirmText(event.target.value)}
						autoComplete="off"
					/>
				</div>

				<DialogFooter>
					<Button type="button" variant="outline" onClick={() => setOpen(false)}>
						Cancel
					</Button>
					<Button
						type="button"
						variant="destructive"
						disabled={!canConfirm || isPending}
						onClick={handleDelete}
					>
						{isPending ? 'Deleting…' : 'Delete organization'}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
