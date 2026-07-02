import type { Metadata } from 'next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoginForm } from '@/features/auth/components/login-form';

export const metadata: Metadata = {
	title: 'Sign in — SaaS Starter',
};

export default function LoginPage() {
	return (
		<Card>
			<CardHeader>
				<CardTitle className="text-xl">Sign in</CardTitle>
				<CardDescription>Enter your email and password to access your account.</CardDescription>
			</CardHeader>
			<CardContent>
				<LoginForm />
			</CardContent>
		</Card>
	);
}
