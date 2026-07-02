# Architecture Overview

This project uses a feature-first architecture built on Next.js App Router.

## Core Principles

- `app/` is for routing only
- `features/` contains all business logic
- `components/` contains reusable UI only
- `lib/` contains infrastructure and utilities

## Data Flow

UI → Actions → Services → Supabase → Database

## Key Constraint

Business logic must never live inside route files or UI components.
