'use client';

import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { inviteMemberAction } from '../actions/organization.actions';
import { inviteMemberSchema, type InviteMemberInput } from '../validation/organization.schema';

type Props = {
	organizationId: string;
};

export function InviteMemberForm({ organizationId }: Props) {
	const router = useRouter();
	const [isPending, startTransition] = useTransition();

	const {
		register,
		handleSubmit,
		reset,
		formState: { errors },
	} = useForm<InviteMemberInput>({
		resolver: zodResolver(inviteMemberSchema),
		defaultValues: { email: '', role: 'member' },
	});

	function onSubmit(values: InviteMemberInput) {
		startTransition(async () => {
			const result = await inviteMemberAction(organizationId, values);

			if (!result.success) {
				toast.error(result.error);
				return;
			}

			toast.success('Member added.');
			reset();
			router.refresh();
		});
	}

	return (
		<form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3 sm:flex-row sm:items-end" noValidate>
			<div className="flex-1 space-y-2">
				<Label htmlFor="invite-email">Email</Label>
				<Input
					id="invite-email"
					type="email"
					placeholder="teammate@company.com"
					aria-invalid={Boolean(errors.email)}
					{...register('email')}
				/>
				{errors.email ? <p className="text-sm text-destructive">{errors.email.message}</p> : null}
			</div>

			<div className="space-y-2">
				<Label htmlFor="invite-role">Role</Label>
				<select
					id="invite-role"
					className={cn(
						'flex h-9 w-full min-w-28 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none transition-[color,box-shadow]',
						'focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50',
					)}
					{...register('role')}
				>
					<option value="member">Member</option>
					<option value="admin">Admin</option>
				</select>
			</div>

			<Button type="submit" disabled={isPending}>
				{isPending ? 'Adding…' : 'Add member'}
			</Button>
		</form>
	);
}
