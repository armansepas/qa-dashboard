# Task 02: Database Setup (Drizzle + SQLite)

## Status: ⏳ PENDING

## Requirements

- Install Drizzle ORM and better-sqlite3 driver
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

## Files Created

### Code

### Documentation

## Next Steps

1. Proceed to Task 03 — API Layer
