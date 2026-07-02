# Supabase Guide

## Structure

- Use Supabase Auth for authentication
- Use PostgreSQL as primary database
- Use RLS policies for security

## Clients

- browser client → frontend
- server client → server actions
- admin client → secure backend operations

## Rules

- Never expose service role key to client
- Always validate permissions server-side
- Always use RLS
