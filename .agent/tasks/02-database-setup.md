# Task 02: Database Setup (Drizzle + SQLite)

## Status: ✅ COMPLETED

## Requirements

- Install Drizzle ORM and better-sqlite3 driver (Note: Used @libsql/client due to native binding issues)
- Install drizzle-kit for migrations
- Create Drizzle config file (drizzle.config.ts)
- Create database connection module (lib/db/index.ts)
- Define all schemas following the constitution data model:
  - Topic schema
  - Thread schema
  - Comment schema
  - Attachment schema
- All entities use string IDs (ulid/cuid2), not auto-increment
- All entities include: id, createdBy, createdAt, updatedAt, isDeleted
- Thread has priority enum (low | medium | high | urgent)
- Thread has status enum (open | inProgress | resolved | wontfix | duplicate | blocked | devRejected | prodRejected)
- Comment has parentType ("topic" | "thread") and parentId
- Attachment has parentType ("topic" | "thread" | "comment") and parentId
- Generate and run initial migration
- Create seed script (optional, for dev convenience)

## Completed

- ✅ Installed Drizzle ORM, @libsql/client, ulid, drizzle-kit, and tsx.
- ✅ Created [drizzle.config.ts](drizzle.config.ts).
- ✅ Created [lib/db/index.ts](lib/db/index.ts) using libsql client.
- ✅ Defined schemas in [db/schema.ts](db/schema.ts) with appropriate enums and base fields.
- ✅ Generated and pushed initial migration to `sqlite.db`.
- ✅ Created and ran [db/seed.ts](db/seed.ts).
- ✅ Documented database setup in [.agent/core/database.md](.agent/core/database.md).

## Files Created

### Code

- [drizzle.config.ts](drizzle.config.ts) — Drizzle configuration
- [lib/db/index.ts](lib/db/index.ts) — Database connection
- [db/schema.ts](db/schema.ts) — Table definitions
- [db/seed.ts](db/seed.ts) — Seed script
- [db/migrations/](db/migrations/) — Generated migrations

### Documentation

- [.agent/core/database.md](.agent/core/database.md)

## Next Steps

1. Proceed to Task 03 — API Layer
