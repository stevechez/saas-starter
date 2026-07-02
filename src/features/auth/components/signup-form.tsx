'use client';

import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { signupAction } from '../actions/auth.actions';
import { signupSchema, type SignupInput } from '../validation/auth.schema';

export function SignupForm() {
	const [isPending, startTransition] = useTransition();
	const [confirmation, setConfirmation] = useState<string | null>(null);

	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<SignupInput>({
		resolver: zodResolver(signupSchema),
		defaultValues: { email: '', password: '', confirmPassword: '' },
	});

	function onSubmit(values: SignupInput) {
		startTransition(async () => {
			const result = await signupAction(values);

			if (!result.success) {
				toast.error(result.error);
				return;
			}

			if (result.message) {
				setConfirmation(result.message);
				toast.success(result.message);
			}
		});
	}

	if (confirmation) {
		return (
			<div className="space-y-4 text-center">
				<p className="text-sm text-foreground">{confirmation}</p>
				<Link
					href="/login"
					className="text-sm font-medium text-foreground underline-offset-4 hover:underline"
				>
					Back to login
				</Link>
			</div>
		);
	}

	return (
		<form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
			<div className="space-y-2">
				<Label htmlFor="email">Email</Label>
				<Input
					id="email"
					type="email"
					autoComplete="email"
					placeholder="you@company.com"
					aria-invalid={Boolean(errors.email)}
					{...register('email')}
				/>
				{errors.email ? (
					<p className="text-sm text-destructive">{errors.email.message}</p>
				) : null}
			</div>

			<div className="space-y-2">
				<Label htmlFor="password">Password</Label>
				<Input
					id="password"
					type="password"
					autoComplete="new-password"
					placeholder="••••••••"
					aria-invalid={Boolean(errors.password)}
					{...register('password')}
				/>
				{errors.password ? (
					<p className="text-sm text-destructive">{errors.password.message}</p>
				) : null}
			</div>

			<div className="space-y-2">
				<Label htmlFor="confirmPassword">Confirm password</Label>
				<Input
					id="confirmPassword"
					type="password"
					autoComplete="new-password"
					placeholder="••••••••"
					aria-invalid={Boolean(errors.confirmPassword)}
					{...register('confirmPassword')}
				/>
				{errors.confirmPassword ? (
					<p className="text-sm text-destructive">{errors.confirmPassword.message}</p>
				) : null}
			</div>

			<Button type="submit" className="w-full" disabled={isPending}>
				{isPending ? 'Creating account…' : 'Create account'}
			</Button>

			<p className="text-center text-sm text-muted-foreground">
				Already have an account?{' '}
				<Link href="/login" className="font-medium text-foreground underline-offset-4 hover:underline">
					Sign in
				</Link>
			</p>
		</form>
	);
}
