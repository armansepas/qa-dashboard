# API Layer (Server Actions)

## Purpose

Provides a set of Next.js Server Actions for all data mutations and retrievals. These actions interact with the SQLite database via Drizzle ORM and include input validation using Zod.

## Location

- Topic Actions: [lib/actions/topics.ts](lib/actions/topics.ts)
- Thread Actions: [lib/actions/threads.ts](lib/actions/threads.ts)
- Comment Actions: [lib/actions/comments.ts](lib/actions/comments.ts)
- Validation Schemas: [lib/validation/index.ts](lib/validation/index.ts)

## Key Features

- **Server Actions**: All mutations are handled via `use server` functions.
- **Validation**: Zod is used to validate all incoming data.
- **ID Generation**: `ulid` is used for unique, sortable IDs across all entities.
- **Soft Deletion**: Entities are updated with `isDeleted: true` instead of being hard-deleted.
- **System Comments**: Automated comments are generated in [lib/actions/threads.ts](lib/actions/threads.ts) when thread properties (status, priority, description) are updated.
- **Response Shape**: Consistent `{ data?, error? }` response format.

## Related

- [db/schema.ts](db/schema.ts)
- [lib/db/index.ts](lib/db/index.ts)
