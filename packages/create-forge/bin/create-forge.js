#!/usr/bin/env node

/**
 * create-forge
 *
 * Scaffolds a new Forge SaaS app: clones the template, strips its git
 * history and this CLI's own source, re-initializes git, installs
 * dependencies with pnpm, copies .env.example -> .env.local, and prints
 * next steps.
 *
 * Zero third-party dependencies on purpose: the whole pitch is "no broken
 * installs," so this script only relies on Node's standard library plus
 * `git` and `pnpm` already being on the machine (both are checked and
 * reported clearly before anything happens).
 */

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync, copyFileSync } from 'node:fs';
import path from 'node:path';

// TODO: update once the public template repo has a permanent home (e.g. a
// buildrailhq org repo). This must stay a *public* URL - create-forge clones
// it anonymously, with no credentials.
const TEMPLATE_REPO_URL = 'https://github.com/stevechez/saas-starter.git';

const colors = {
	reset: '\x1b[0m',
	bold: '\x1b[1m',
	dim: '\x1b[2m',
	green: '\x1b[32m',
	red: '\x1b[31m',
	cyan: '\x1b[36m',
};

function log(message) {
	console.log(message);
}

function step(message) {
	console.log(`${colors.cyan}→${colors.reset} ${message}`);
}

function success(message) {
	console.log(`${colors.green}✓${colors.reset} ${message}`);
}

function fail(message) {
	console.error(`${colors.red}✗ ${message}${colors.reset}`);
	process.exit(1);
}

function commandExists(command) {
	const result = spawnSync(command, ['--version'], { stdio: 'ignore' });
	return result.status === 0;
}

function run(command, args, cwd) {
	const result = spawnSync(command, args, { cwd, stdio: 'inherit' });

	if (result.status !== 0) {
		throw new Error(`${command} ${args.join(' ')} exited with code ${result.status}`);
	}
}

/**
 * Commits with the user's own git identity if they have one configured.
 * Falls back to a local, commit-only identity otherwise, rather than
 * failing the whole install over a machine that has git but no global
 * user.name/user.email set yet - not uncommon on a brand-new machine, and
 * not something this CLI should block on.
 */
function commitInitial(targetDir) {
	const commitArgs = ['-C', targetDir, 'commit', '--quiet', '-m', 'Initial commit from create-forge'];
	const attempt = spawnSync('git', commitArgs, { stdio: 'pipe' });

	if (attempt.status === 0) return;

	const stderr = attempt.stderr?.toString() ?? '';
	if (!stderr.includes('Please tell me who you are')) {
		throw new Error(`git commit exited with code ${attempt.status}\n${stderr}`);
	}

	run(
		'git',
		[
			'-C',
			targetDir,
			'-c',
			'user.name=create-forge',
			'-c',
			'user.email=noreply@buildrailhq.com',
			'commit',
			'--quiet',
			'-m',
			'Initial commit from create-forge',
		],
	);
}

function main() {
	const targetArg = process.argv[2];

	if (!targetArg) {
		fail('Usage: npx create-forge <project-name>');
	}

	const targetDir = path.resolve(process.cwd(), targetArg);
	const projectName = path.basename(targetDir);

	if (existsSync(targetDir) && readdirSync(targetDir).length > 0) {
		fail(`"${targetArg}" already exists and is not empty. Choose a different name or remove it first.`);
	}

	log(`\n${colors.bold}Creating ${projectName}${colors.reset}\n`);

	step('Checking prerequisites');
	if (!commandExists('git')) {
		fail('git is required but was not found on your PATH. Install git and try again: https://git-scm.com/downloads');
	}
	if (!commandExists('pnpm')) {
		fail(
			'pnpm is required but was not found on your PATH. Install it with `corepack enable` (Node 16.9+) or see https://pnpm.io/installation',
		);
	}
	success('git and pnpm found');

	step('Cloning template');
	try {
		mkdirSync(targetDir, { recursive: true });
		run('git', ['clone', '--depth', '1', '--quiet', TEMPLATE_REPO_URL, targetDir]);
	} catch (error) {
		rmSync(targetDir, { recursive: true, force: true });
		fail(`Could not clone the template. Check your network connection and try again.\n  ${error.message}`);
	}
	success('Template cloned');

	step('Removing template git history and CLI source');
	rmSync(path.join(targetDir, '.git'), { recursive: true, force: true });
	// The template repo is a workspace that contains this very CLI package -
	// a generated app should ship as a plain single-package Next.js project,
	// not a monorepo containing its own installer.
	rmSync(path.join(targetDir, 'packages'), { recursive: true, force: true });
	stripWorkspacePackagesField(targetDir);
	success('Cleaned up');

	step('Initializing git');
	try {
		run('git', ['init', '--quiet', targetDir]);
		run('git', ['-C', targetDir, 'add', '-A']);
		commitInitial(targetDir);
	} catch (error) {
		fail(`Could not initialize git history.\n  ${error.message}`);
	}
	success('Git initialized');

	step('Installing dependencies (pnpm install)');
	try {
		run('pnpm', ['install'], targetDir);
	} catch (error) {
		fail(
			`Dependency install failed. The project was still created at ${targetArg} - cd in and run \`pnpm install\` again once the issue below is resolved.\n  ${error.message}`,
		);
	}
	success('Dependencies installed');

	step('Setting up environment variables');
	const envExample = path.join(targetDir, '.env.example');
	const envLocal = path.join(targetDir, '.env.local');
	if (existsSync(envExample) && !existsSync(envLocal)) {
		copyFileSync(envExample, envLocal);
		success('.env.local created from .env.example');
	}

	log(`\n${colors.bold}${colors.green}You now have a working SaaS application.${colors.reset}\n`);
	log(`  cd ${targetArg}`);
	log('  Fill in .env.local with your Supabase project keys');
	log('  pnpm dev\n');
	log(`${colors.dim}Docs: see README.md and docs/ in your new project for architecture and setup details.${colors.reset}\n`);
}

/** Removes the `packages:` workspace field, keeping the rest of pnpm-workspace.yaml intact. */
function stripWorkspacePackagesField(targetDir) {
	const workspaceFile = path.join(targetDir, 'pnpm-workspace.yaml');
	if (!existsSync(workspaceFile)) return;

	const contents = readFileSync(workspaceFile, 'utf8');
	const stripped = contents.replace(/^packages:\n(?:[ \t]+-[^\n]*\n)+\n?/m, '');
	writeFileSync(workspaceFile, stripped);
}

main();
