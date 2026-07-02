'use client';

import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createProjectAction } from '../actions/project.actions';
import { createProjectSchema, type CreateProjectInput } from '../validation/project.schema';

export function ProjectForm() {
	const router = useRouter();
	const [isPending, startTransition] = useTransition();

	const {
		register,
		handleSubmit,
		reset,
		formState: { errors },
	} = useForm<CreateProjectInput>({
		resolver: zodResolver(createProjectSchema),
		defaultValues: { name: '', description: '' },
	});

	function onSubmit(values: CreateProjectInput) {
		startTransition(async () => {
			const result = await createProjectAction(values);

			if (!result.success) {
				toast.error(result.error);
				return;
			}

			toast.success(`"${result.project.name}" created.`);
			reset();
			router.refresh();
		});
	}

	return (
		<form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
			<div className="space-y-2">
				<Label htmlFor="name">Project name</Label>
				<Input
					id="name"
					placeholder="Acme Website Redesign"
					aria-invalid={Boolean(errors.name)}
					{...register('name')}
				/>
				{errors.name ? <p className="text-sm text-destructive">{errors.name.message}</p> : null}
			</div>

			<div className="space-y-2">
				<Label htmlFor="description">Description</Label>
				<Input
					id="description"
					placeholder="Optional description"
					aria-invalid={Boolean(errors.description)}
					{...register('description')}
				/>
				{errors.description ? (
					<p className="text-sm text-destructive">{errors.description.message}</p>
				) : null}
			</div>

			<Button type="submit" disabled={isPending}>
				{isPending ? 'Creating…' : 'Create project'}
			</Button>
		</form>
	);
}
