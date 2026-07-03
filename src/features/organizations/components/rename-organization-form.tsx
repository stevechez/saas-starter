'use client';

import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { renameOrganizationAction } from '../actions/organization.actions';
import { renameOrganizationSchema, type RenameOrganizationInput } from '../validation/organization.schema';

type Props = {
	organizationId: string;
	currentName: string;
};

export function RenameOrganizationForm({ organizationId, currentName }: Props) {
	const router = useRouter();
	const [isPending, startTransition] = useTransition();

	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<RenameOrganizationInput>({
		resolver: zodResolver(renameOrganizationSchema),
		defaultValues: { name: currentName },
	});

	function onSubmit(values: RenameOrganizationInput) {
		startTransition(async () => {
			const result = await renameOrganizationAction(organizationId, values);

			if (!result.success) {
				toast.error(result.error);
				return;
			}

			toast.success('Organization renamed.');
			router.refresh();
		});
	}

	return (
		<form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3 sm:flex-row sm:items-end" noValidate>
			<div className="flex-1 space-y-2">
				<Label htmlFor="organization-name">Organization name</Label>
				<Input
					id="organization-name"
					aria-invalid={Boolean(errors.name)}
					{...register('name')}
				/>
				{errors.name ? <p className="text-sm text-destructive">{errors.name.message}</p> : null}
			</div>

			<Button type="submit" disabled={isPending}>
				{isPending ? 'Saving…' : 'Save'}
			</Button>
		</form>
	);
}
