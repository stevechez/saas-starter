import type { Metadata } from 'next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoginForm } from '@/features/auth/components/login-form';

export const metadata: Metadata = {
	title: 'Sign in — SaaS Starter',
};

type Props = {
	searchParams: Promise<{ next?: string }>;
};

export default async function LoginPage({ searchParams }: Props) {
	const { next } = await searchParams;

	return (
		<Card>
			<CardHeader>
				<CardTitle className="text-xl">Sign in</CardTitle>
				<CardDescription>Enter your email and password to access your account.</CardDescription>
			</CardHeader>
			<CardContent>
				<LoginForm next={next} />
			</CardContent>
		</Card>
	);
}
