'use client';

import { useState } from 'react';
import { Dialog } from 'radix-ui';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { NavLinks } from '@/components/navigation/nav-links';

export function MobileNav() {
	const [open, setOpen] = useState(false);

	return (
		<Dialog.Root open={open} onOpenChange={setOpen}>
			<Dialog.Trigger asChild>
				<Button type="button" variant="ghost" size="icon-sm" className="md:hidden" aria-label="Open menu">
					<Menu className="size-4" aria-hidden />
				</Button>
			</Dialog.Trigger>

			<Dialog.Portal>
				<Dialog.Overlay className="fixed inset-0 z-40 bg-black/40 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 md:hidden" />
				<Dialog.Content
					className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r bg-background p-4 shadow-lg outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left md:hidden"
					aria-describedby={undefined}
				>
					<div className="mb-6 flex items-center justify-between">
						<Dialog.Title className="text-lg font-semibold">SaaS Starter</Dialog.Title>
						<Dialog.Close asChild>
							<Button type="button" variant="ghost" size="icon-sm" aria-label="Close menu">
								<X className="size-4" aria-hidden />
							</Button>
						</Dialog.Close>
					</div>

					<NavLinks onNavigate={() => setOpen(false)} />
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
	);
}
