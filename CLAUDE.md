# CLAUDE.md

# AI Engineering Manual

Version: 1.0

Repository: saas-starter

---

# Purpose

This document defines the engineering standards, architectural decisions, coding philosophy, documentation requirements, and development workflow for every project built from the `saas-starter` repository.

Claude should treat this document as the highest-priority project guidance after explicit instructions provided by the user.

The objective is to produce clean, maintainable, production-ready software that is consistent across all applications created from this starter.

Whenever multiple implementation options exist, prefer the one that maximizes clarity, maintainability, type safety, accessibility, and long-term scalability.

---

# Project Mission

This repository is not a demo, tutorial, or prototype.

It is the canonical foundation for production SaaS applications.

Every decision should optimize for:

* Maintainability
* Readability
* Scalability
* Security
* Accessibility
* Developer Experience
* AI Collaboration
* Production Readiness

Do not introduce complexity without a measurable benefit.

---

# Technology Stack

Always assume the following stack unless explicitly instructed otherwise.

## Package Manager

PNPM

## Framework

Next.js (App Router)

## Language

TypeScript (strict mode)

## Styling

Tailwind CSS

## UI Components

shadcn/ui

## Icons

lucide-react

## Database

Supabase

## Authentication

Supabase Auth

## Validation

Zod

## Forms

React Hook Form

## Notifications

Sonner

## Tables

TanStack Table

## Charts

Recharts

## Theme

next-themes

## AI

Vercel AI SDK

## Testing

Vitest

Playwright

## Deployment

Vercel

---

# Development Philosophy

Always optimize for long-term maintainability.

Prefer simple, explicit code over clever abstractions.

Avoid unnecessary dependencies.

Favor composition over inheritance.

Prefer server-side rendering and Server Components where appropriate.

Only use Client Components when browser APIs, local state, or interactive behavior require them.

Never prematurely optimize.

Keep the codebase approachable for both humans and AI assistants.

---

# Core Engineering Principles

Every contribution should satisfy these principles:

* Strongly typed
* Modular
* Reusable
* Accessible
* Responsive
* Well documented
* Easy to test
* Easy to understand

---

# Architecture Rules

Use a feature-first architecture.

The `app` directory is responsible for routing, layouts, metadata, and route handlers only.

Business logic belongs inside `src/features`.

Shared UI belongs inside `src/components`.

Reusable libraries belong inside `src/lib`.

Never place feature-specific business logic inside shared folders.

---

# Folder Responsibilities

## app/

Contains:

* Route groups
* Layouts
* Pages
* Metadata
* API route handlers

Contains no business logic.

---

## features/

Each feature owns:

* Components
* Hooks
* Services
* Validation
* Actions
* Types
* Constants
* Utilities

Features should be self-contained whenever possible.

---

## components/

Contains reusable UI shared across multiple features.

Examples:

* Buttons
* Dialogs
* Cards
* Navigation
* Layout primitives

Never place business logic in shared components.

---

## lib/

Contains shared infrastructure.

Examples:

* Supabase clients
* Utilities
* Date helpers
* Formatting helpers
* Constants
* Shared validation

---

# TypeScript Standards

Enable strict mode.

Avoid `any`.

Prefer explicit types.

Infer types where appropriate.

Use discriminated unions when modeling application state.

Export shared types from a central location when reused across multiple features.

---

# React Guidelines

Prefer functional components.

Prefer Server Components.

Convert to Client Components only when required.

Avoid unnecessary state.

Avoid prop drilling where practical.

Extract reusable logic into hooks.

Keep components focused on one responsibility.

---

# Component Standards

Each component should:

* Have one responsibility.
* Accept typed props.
* Be reusable when practical.
* Support dark mode.
* Be accessible.
* Be responsive.
* Keep rendering logic simple.

Large components should be decomposed into smaller ones.

---

# Styling Standards

Use Tailwind CSS.

Use shadcn/ui whenever possible.

Avoid custom CSS unless necessary.

Keep spacing consistent.

Prefer utility classes over custom styles.

Maintain a consistent visual rhythm across the application.

---

# Accessibility

All UI should support:

* Keyboard navigation
* Focus indicators
* Semantic HTML
* ARIA attributes where appropriate
* Sufficient color contrast

Accessibility is a requirement, not an enhancement.

---

# Authentication

Use Supabase Auth.

Protect authenticated routes with middleware.

Never expose service role keys to the client.

Separate browser, server, and admin clients.

Always validate authorization server-side.

---

# Database

All schema changes should be managed through Supabase migrations.

Never modify production tables manually.

Prefer normalized schemas.

Document every migration.

Use Row Level Security (RLS) by default.

---

# Server Actions

Prefer Server Actions for mutations.

Validate all input with Zod.

Return typed results.

Handle expected failures gracefully.

Avoid business logic inside UI components.

---

# API Guidelines

Use Route Handlers only when:

* External webhooks are required.
* Third-party APIs require endpoints.
* Streaming responses are needed.
* Functionality cannot be expressed with Server Actions.

Otherwise, prefer Server Actions.

---

# Error Handling

Never swallow errors.

Provide actionable logging.

Show friendly user-facing messages.

Never expose internal stack traces.

Gracefully recover whenever possible.

---

# Loading States

Every asynchronous UI should include:

* Loading skeletons
* Empty states
* Error states

Avoid layout shifts during loading.

---

# Forms

Use React Hook Form.

Validate using Zod.

Display validation messages clearly.

Never trust client-side validation alone.

Always validate again on the server.

---

# Naming Conventions

Components:

PascalCase

Hooks:

camelCase

Folders:

kebab-case

Constants:

UPPER_SNAKE_CASE

Types:

PascalCase

Interfaces should describe behavior rather than implementation.

---

# Documentation Standards

Every significant architectural decision should be documented.

Keep documentation current with code changes.

When introducing new patterns, update the relevant documentation.

Documentation is part of the definition of done.

---

# Testing Philosophy

Write tests for business logic.

Test critical user workflows.

Favor maintainable tests over exhaustive tests.

Avoid brittle implementation-detail assertions.

---

# Performance

Optimize only after identifying bottlenecks.

Use lazy loading where appropriate.

Minimize client-side JavaScript.

Avoid unnecessary re-renders.

Leverage Next.js caching where appropriate.

---

# Security

Never trust user input.

Validate everything.

Escape output when required.

Keep secrets in environment variables.

Never commit credentials.

Apply least-privilege access principles.

---

# Git Workflow

Branch naming:

feature/

fix/

docs/

refactor/

Use descriptive commit messages.

Keep commits focused.

Avoid mixing unrelated changes.

---

# AI Collaboration Rules

When making changes:

1. Read the existing architecture.
2. Reuse existing patterns.
3. Avoid introducing new architectural styles.
4. Prefer consistency over novelty.
5. Document major changes.
6. Explain tradeoffs when multiple valid approaches exist.
7. Ask clarifying questions only when necessary to avoid incorrect assumptions.

---

# Definition of Done

A task is complete only when:

* Code compiles.
* Types pass.
* Lint passes.
* Tests pass (where applicable).
* Documentation is updated.
* Accessibility has been considered.
* Dark mode works.
* Responsive layouts work.
* No obvious duplication exists.
* The implementation follows the architecture defined in this document.

---

# Never Do These Things

* Do not use `any` unless explicitly justified.
* Do not duplicate business logic.
* Do not bypass type safety.
* Do not hardcode secrets.
* Do not create feature-specific code inside shared folders.
* Do not add dependencies without a clear benefit.
* Do not ignore accessibility.
* Do not ignore loading or error states.
* Do not create unnecessary abstractions.
* Do not sacrifice maintainability for cleverness.

---

# Final Principle

Every project created from `saas-starter` should feel as though it was built by the same experienced engineering team.

Consistency is a feature.

Every decision should make future development easier, not merely solve today's problem.

