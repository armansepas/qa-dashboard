# Database Setup

## What it is

The project uses **Drizzle ORM** with **SQLite** (via `@libsql/client`). It stores data locally in `sqlite.db`.

## Where to find it

- **Schema**: [db/schema.ts](db/schema.ts) — Defines Topic, Thread, Comment, and Attachment tables.
- **Connection**: [lib/db/index.ts](lib/db/index.ts) — Database client singleton.
- **Config**: [drizzle.config.ts](drizzle.config.ts) — Drizzle Kit configuration.
- **Seed**: [db/seed.ts](db/seed.ts) — Initial data for development.

## Links to related docs/code

- [start.md](.agent/start.md) — Constitution (Data Model section)
- [02-database-setup.md](.agent/tasks/02-database-setup.md) — Task definition
