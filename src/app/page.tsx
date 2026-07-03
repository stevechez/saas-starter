import type { Metadata } from 'next';
import { SiteHeader } from '@/components/landing/SiteHeader';
import { SiteFooter } from '@/components/landing/SiteFooter';
import { Hero } from '@/components/landing/Hero';
import { Problem } from '@/components/landing/Problem';
import { Solution } from '@/components/landing/Solution';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { Features } from '@/components/landing/Features';
import { Philosophy } from '@/components/landing/Philosophy';
import { Trust } from '@/components/landing/Trust';
import { CliExperience } from '@/components/landing/CliExperience';
import { Audience } from '@/components/landing/Audience';
import { CTA } from '@/components/landing/CTA';

export const metadata: Metadata = {
	title: 'Forge by BuildRail — Production SaaS apps without architectural decisions',
	description:
		'Forge is a deterministic development system that installs a working SaaS foundation in minutes using a single CLI command.',
};

export default function Home() {
	return (
		<div className="flex flex-1 flex-col bg-background">
			<SiteHeader />
			<Hero />
			<Problem />
			<Solution />
			<HowItWorks />
			<Features />
			<Philosophy />
			<Trust />
			<CliExperience />
			<Audience />
			<CTA />
			<SiteFooter />
		</div>
	);
}
