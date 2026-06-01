# KinWeave

Collaborative Human Relationship Graph Platform.

KinWeave is a graph-first MVP for collaboratively maintaining family relationship networks. It is intentionally focused on person management, relationship management, authentication, and an interactive Cytoscape graph experience.

## Stack

- `apps/web`: Next.js App Router, React, TypeScript, TailwindCSS, shadcn-style UI components, Zustand, urql, Cytoscape.js, react-hook-form, zod, framer-motion
- `apps/api`: NestJS, GraphQL, Prisma ORM, JWT authentication
- `packages/ui`: reusable shadcn-style UI primitives
- `packages/types`: shared MVP graph/person types
- `postgres`: PostgreSQL via Docker Compose

## Run With Docker

From the `genealogy-platform` directory:

```bash
docker compose up
```

Then open:

- Frontend: http://localhost:3000
- Backend GraphQL: http://localhost:4000/graphql

The API runs Prisma migrations and seeds sample data on startup.

Demo account:

```text
Email: demo@kinweave.local
Password: kinweave123
```

## Local Development

1. Install dependencies:

```bash
pnpm install
```

2. Start PostgreSQL:

```bash
docker compose up postgres
```

3. Create app env files:

```bash
cp .env.example apps/api/.env
cp .env.example apps/web/.env.local
```

4. Prepare the database:

```bash
pnpm --filter @kinweave/api prisma:generate
pnpm --filter @kinweave/api prisma:migrate:deploy
pnpm --filter @kinweave/api prisma:seed
```

5. Start both apps:

```bash
pnpm dev
```

## MVP Features

- Register and login with JWT authentication
- Protected dashboard, person, and graph routes
- Create and update person nodes
- Create relationship edges: parent, child, spouse, sibling
- Browse person profiles with connected people and relationship editor
- Explore the graph with pan, zoom, draggable nodes, labels, hover highlighting, fit, center, search, and layout switching
- Shared database editing model for lightweight collaboration

## Graph API Shape

The `graph(personId)` query returns Cytoscape-compatible data:

```json
{
  "nodes": [
    {
      "data": {
        "id": "p-elena",
        "label": "Elena Rivera",
        "focus": true
      }
    }
  ],
  "edges": [
    {
      "data": {
        "id": "r-elena-sofia-parent",
        "source": "p-elena",
        "target": "p-sofia",
        "type": "parent",
        "label": "Parent"
      }
    }
  ]
}
```

## Monorepo Layout

```text
genealogy-platform/
  apps/
    web/
    api/
  packages/
    ui/
    types/
```

## Notes

This MVP intentionally avoids AI features, Neo4j, microservices, and Kubernetes. The schema is kept simple so future versions can expand into blended families, adoption relationships, maternal/paternal branches, graph permissions, and cross-family linking without making the initial product heavy.

