import type { Metadata } from 'next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SignupForm } from '@/features/auth/components/signup-form';

export const metadata: Metadata = {
	title: 'Create account — SaaS Starter',
};

export default function SignupPage() {
	return (
		<Card>
			<CardHeader>
				<CardTitle className="text-xl">Create an account</CardTitle>
				<CardDescription>Start building on top of SaaS Starter in minutes.</CardDescription>
			</CardHeader>
			<CardContent>
				<SignupForm />
			</CardContent>
		</Card>
	);
}
