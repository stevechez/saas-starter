import type { Metadata } from 'next';

export const metadata: Metadata = {
	title: 'Settings — SaaS Starter',
};

export default function SettingsPage() {
	return (
		<div className="space-y-6">
			<div>
				<h1 className="text-2xl font-bold">Settings</h1>
				<p className="text-sm text-muted-foreground">
					Account and workspace settings will live here.
				</p>
			</div>

			<div className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">
				Settings management is not implemented yet.
			</div>
		</div>
	);
}
