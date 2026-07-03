'use client';

import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { loginAction } from '../actions/auth.actions';
import { loginSchema, type LoginInput } from '../validation/auth.schema';

type Props = {
	next?: string;
};

export function LoginForm({ next }: Props) {
	const [isPending, startTransition] = useTransition();

	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<LoginInput>({
		resolver: zodResolver(loginSchema),
		defaultValues: { email: '', password: '' },
	});

	function onSubmit(values: LoginInput) {
		startTransition(async () => {
			const result = await loginAction(values, next);

			if (!result.success) {
				toast.error(result.error);
			}
		});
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
					autoComplete="current-password"
					placeholder="••••••••"
					aria-invalid={Boolean(errors.password)}
					{...register('password')}
				/>
				{errors.password ? (
					<p className="text-sm text-destructive">{errors.password.message}</p>
				) : null}
			</div>

			<Button type="submit" className="w-full" disabled={isPending}>
				{isPending ? 'Signing in…' : 'Sign in'}
			</Button>

			<p className="text-center text-sm text-muted-foreground">
				Don&apos;t have an account?{' '}
				<Link href="/signup" className="font-medium text-foreground underline-offset-4 hover:underline">
					Sign up
				</Link>
			</p>
		</form>
	);
}
