# ev-platform

A web app in a monorepo with a Next.js frontend and a NestJS backend.

## Structure

| Path | Content |
| --- | --- |
| `apps/frontend` | Next.js (App Router, TypeScript, Tailwind) on port 3000 |
| `apps/backend` | NestJS (TypeScript) on port 3001 |
| `packages/` | Shared code (empty for now) |
| `docker-compose.yml` | Local MySQL 8.4 on port 3306 |

The workspace uses pnpm workspaces. Turborepo runs the tasks of all apps.

## Requirements

- Node.js 22 or later
- pnpm through Corepack (`corepack enable`)
- Docker

## Start locally

Install the dependencies:

```bash
pnpm install
```

Start MySQL:

```bash
pnpm db:up
```

Start the frontend and the backend together:

```bash
pnpm dev
```

To start one app only, use a filter:

```bash
pnpm --filter backend dev
```

## Other commands

```bash
pnpm build
pnpm lint
pnpm test
pnpm db:down
```
