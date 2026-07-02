'use client';

import { useTransition } from 'react';
import { Dialog } from 'radix-ui';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createOrganizationAction } from '../actions/organization.actions';
import { createOrganizationSchema, type CreateOrganizationInput } from '../validation/organization.schema';

type Props = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
};

export function CreateOrganizationDialog({ open, onOpenChange }: Props) {
	const router = useRouter();
	const [isPending, startTransition] = useTransition();

	const {
		register,
		handleSubmit,
		reset,
		formState: { errors },
	} = useForm<CreateOrganizationInput>({
		resolver: zodResolver(createOrganizationSchema),
		defaultValues: { name: '' },
	});

	function onSubmit(values: CreateOrganizationInput) {
		startTransition(async () => {
			const result = await createOrganizationAction(values);

			if (!result.success) {
				toast.error(result.error);
				return;
			}

			toast.success(`"${result.organization?.name}" created.`);
			reset();
			onOpenChange(false);
			router.refresh();
		});
	}

	return (
		<Dialog.Root open={open} onOpenChange={onOpenChange}>
			<Dialog.Portal>
				<Dialog.Overlay className="fixed inset-0 z-40 bg-black/40 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
				<Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-full max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-lg border bg-background p-6 shadow-lg outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95">
					<div className="mb-4 flex items-center justify-between">
						<Dialog.Title className="text-lg font-semibold">New organization</Dialog.Title>
						<Dialog.Close asChild>
							<Button type="button" variant="ghost" size="icon-sm" aria-label="Close">
								<X className="size-4" aria-hidden />
							</Button>
						</Dialog.Close>
					</div>
					<Dialog.Description className="mb-4 text-sm text-muted-foreground">
						Create a new workspace. You&apos;ll be added as its owner.
					</Dialog.Description>

					<form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
						<div className="space-y-2">
							<Label htmlFor="org-name">Organization name</Label>
							<Input
								id="org-name"
								placeholder="Acme Inc."
								aria-invalid={Boolean(errors.name)}
								{...register('name')}
							/>
							{errors.name ? (
								<p className="text-sm text-destructive">{errors.name.message}</p>
							) : null}
						</div>

						<Button type="submit" className="w-full" disabled={isPending}>
							{isPending ? 'Creating…' : 'Create organization'}
						</Button>
					</form>
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
	);
}
