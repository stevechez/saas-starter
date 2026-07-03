# create-forge

Scaffolds a new [Forge](https://forge.buildrailhq.com) app: a production-ready
Next.js + Supabase SaaS foundation with feature-based architecture,
server-first data access, and Zod-validated Server Actions built in.

## Usage

```bash
npx create-forge my-app
cd my-app
# fill in .env.local with your Supabase project keys
pnpm dev
```

## What it does

1. Checks that `git` and `pnpm` are available, with a clear error and
   install link if either is missing.
2. Clones the Forge template.
3. Strips the template's git history and this CLI's own source (the
   template repo is a workspace containing `create-forge` itself - a
   generated app ships as a plain single-package project, not a monorepo).
4. Re-initializes git with a single "Initial commit from create-forge".
5. Runs `pnpm install`.
6. Copies `.env.example` to `.env.local`.

If any step after the clone fails, the project directory is left in place
so you can fix the issue (usually a missing env var or dependency) and
continue manually rather than losing your work.
