'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';

export default function DashboardError({
	error,
	reset,
}: {
	error: Error & { digest?: string };
	reset: () => void;
}) {
	useEffect(() => {
		// Log to your monitoring provider here; never render the raw error to users.
		console.error(error);
	}, [error]);

	return (
		<div className="flex flex-col items-center justify-center gap-3 rounded-md border border-dashed py-16 text-center">
			<p className="text-sm font-medium">Something went wrong</p>
			<p className="max-w-sm text-sm text-muted-foreground">
				We couldn&apos;t load this page. Try again, and contact support if the problem
				continues.
			</p>
			<Button variant="outline" size="sm" onClick={reset}>
				Try again
			</Button>
		</div>
	);
}
