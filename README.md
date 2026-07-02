# SaaS Starter

> **A production-grade, enterprise-ready SaaS boilerplate built for speed, consistency, scalability, and AI-assisted development.**

---

# Vision

**SaaS Starter** is the foundation for every future software application.

Rather than rebuilding the same infrastructure for every project, this repository provides a clean, opinionated, and production-ready starting point that can be cloned and customized for any SaaS application.

This project is designed to eliminate repetitive setup work while enforcing modern development standards, enterprise architecture, and long-term maintainability.

The ultimate goal is simple:

> **Build the foundation once. Build products forever.**

---

# Project Goals

This project exists to provide:

* Enterprise-grade architecture
* Production-ready project structure
* Modern React development practices
* Type-safe development
* Scalable feature organization
* AI-friendly documentation
* Consistent developer experience
* Reusable shared components
* Secure authentication
* Database integration
* Responsive UI
* Accessible interfaces
* Long-term maintainability

Every future application should begin from this repository.

---

# Core Principles

## Production First

This is not a tutorial project.

This is not a demo.

This is not an experimental playground.

Every architectural decision should be something you'd be comfortable deploying to production.

---

## Opinionated Development

Consistency is more valuable than endless configuration.

The project intentionally makes architectural decisions so every future application follows the same patterns.

---

## Simplicity

Use the fewest libraries necessary.

Prefer native Next.js functionality whenever possible.

Avoid unnecessary abstractions.

---

## Scalability

The architecture should support:

* Small MVPs
* Medium business applications
* Enterprise SaaS platforms
* Multi-tenant applications
* AI-powered products

without requiring significant restructuring.

---

## AI-Friendly

The repository is designed to work exceptionally well with AI coding assistants such as Claude and ChatGPT.

Documentation should provide enough context that an AI assistant can understand the project architecture before writing code.

---

# Technology Stack

## Package Manager

* PNPM

## Framework

* Next.js (App Router)

## Language

* TypeScript (Strict Mode)

## Styling

* Tailwind CSS

## UI Components

* shadcn/ui

## Icons

* lucide-react

## Authentication

* Supabase Auth

## Database

* Supabase PostgreSQL

## Validation

* Zod

## Forms

* React Hook Form

## Notifications

* Sonner

## Data Tables

* TanStack Table

## Charts

* Recharts

## Theme

* next-themes

## AI

* Vercel AI SDK

## Testing

* Vitest

## End-to-End Testing

* Playwright

## Formatting

* Prettier

## Linting

* ESLint

## Git Hooks

* Husky

## Deployment

* Vercel

---

# Project Philosophy

The project follows a "build once, reuse forever" mindset.

Every improvement made to this repository benefits every future application.

Whenever a new feature proves generally useful, it should be added back into this starter so future projects automatically inherit the improvement.

---

# Architectural Philosophy

The architecture follows a **feature-first** approach.

Rather than organizing by file type, application logic is grouped by business feature.

This improves maintainability, discoverability, and scalability.

Instead of this:

components/

hooks/

services/

actions/

Everything related to a feature lives together.

---

# Planned Directory Structure

```text
src/
├── app/
│   ├── (marketing)/
│   ├── (auth)/
│   ├── (dashboard)/
│   ├── api/
│   └── layout.tsx
│
├── features/
│   ├── auth/
│   ├── users/
│   ├── dashboard/
│   ├── billing/
│   ├── notifications/
│   └── shared/
│
├── components/
│   ├── ui/
│   ├── layout/
│   ├── navigation/
│   ├── forms/
│   └── common/
│
├── lib/
│   ├── supabase/
│   ├── utils/
│   ├── constants/
│   ├── validation/
│   └── helpers/
│
├── hooks/
├── services/
├── types/
├── styles/
├── docs/
└── tests/
```

---

# Planned Features

The starter will eventually include:

* Authentication
* Authorization
* Protected Routes
* Dashboard Layout
* Marketing Pages
* User Profiles
* Role-Based Permissions
* Middleware
* Database Helpers
* Server Actions
* API Route Examples
* Shared UI Components
* Loading States
* Error Boundaries
* Skeleton Screens
* Empty States
* Theme Switching
* Toast Notifications
* Data Tables
* Charts
* Responsive Navigation

---

# Development Standards

Every piece of code should strive to be:

* Strongly typed
* Reusable
* Modular
* Accessible
* Responsive
* Well documented
* Easy to test
* Easy to understand

---

# Coding Standards

The project favors:

* Small components
* Single responsibility
* Composition over inheritance
* Minimal duplication
* Predictable naming
* Clear folder organization
* Explicit typing
* Consistent formatting

---

# Naming Conventions

## Components

PascalCase

Example:

UserCard.tsx

---

## Hooks

camelCase

Example:

useAuth.ts

---

## Files

Use kebab-case whenever practical.

---

## Constants

UPPER_SNAKE_CASE

---

## Types

PascalCase

---

# Documentation

This repository is intended to be heavily documented.

Planned documentation includes:

* README.md
* CLAUDE.md
* ARCHITECTURE.md
* FOLDER_STRUCTURE.md
* CODING_STANDARDS.md
* SUPABASE_SETUP.md
* AUTHENTICATION.md
* DATABASE.md
* COMPONENTS.md
* API_GUIDELINES.md
* TESTING.md
* DEPLOYMENT.md
* CONTRIBUTING.md
* CHANGELOG.md
* ROADMAP.md
* DECISIONS.md
* PROJECT_CHECKLIST.md

Documentation is considered a first-class feature.

---

# AI Development

The repository is designed for AI-assisted software development.

Claude, ChatGPT, Cursor, and other coding assistants should be able to understand the architecture through the provided documentation.

A dedicated `CLAUDE.md` file will define:

* Architecture rules
* Folder conventions
* Naming conventions
* Coding standards
* Component patterns
* Server Action guidelines
* Database conventions
* Documentation requirements
* Testing expectations

---

# Long-Term Vision

This repository should become the single source of truth for every future SaaS application.

Every enhancement made here should improve every future project.

Rather than creating dozens of disconnected codebases, all applications should evolve from the same high-quality foundation.

---

# Roadmap

## Phase 1

* Project initialization
* Next.js
* TypeScript
* Tailwind CSS
* shadcn/ui
* ESLint
* Prettier
* Husky
* Folder structure
* Theme support

---

## Phase 2

* Supabase
* Authentication
* Middleware
* Database helpers
* Server utilities
* Environment configuration

---

## Phase 3

* Shared components
* Dashboard shell
* Navigation
* Layouts
* UI primitives

---

## Phase 4

* Feature architecture
* Services
* Validation
* Server Actions
* Shared utilities

---

## Phase 5

* Authentication flows
* User management
* Protected routes
* Role-based permissions

---

## Phase 6

* Example CRUD feature
* Best-practice implementation
* Complete reference module

---

## Phase 7

* Comprehensive documentation
* AI integration guides
* Deployment guides
* Production checklists

---

# Success Criteria

The project is considered successful when a new application can be created by cloning this repository, configuring environment variables, connecting a Supabase project, and immediately beginning feature development without additional architectural setup.

Every future project should inherit:

* A consistent architecture
* Modern tooling
* Secure authentication
* Clean project organization
* Comprehensive documentation
* Enterprise-ready development practices

---

# License

This project is intended to serve as the canonical starter template for all future SaaS applications developed from this repository.

