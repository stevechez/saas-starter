# Database Standards

## Rules

- All schema changes via migrations
- Never modify production tables manually
- Use RLS by default
- Normalize data where possible

## Naming

- tables → plural snake_case
- columns → snake_case
- ids → uuid primary keys

## Safety

- All writes must be validated
- Never trust client input
