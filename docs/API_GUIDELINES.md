# API Guidelines

## Preferred Pattern

- Use Server Actions first
- Use API routes only when necessary

## API Routes Use Cases

- webhooks
- third-party integrations
- streaming responses

## Rules

- Validate all inputs with Zod
- Never expose internal errors
- Return typed responses
