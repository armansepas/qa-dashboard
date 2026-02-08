# Task 03: API Layer (Server Actions / Route Handlers)

## Status: ✅ COMPLETED

## Requirements

- Decide on Server Actions vs Route Handlers (or mix) for data mutations
- Create CRUD actions/handlers for Topics:
  - Create topic
  - Get all topics (with soft-delete filter)
  - Get single topic by ID
  - Update topic (title, description)
  - Soft-delete topic
- Create CRUD actions/handlers for Threads:
  - Create thread (linked to topic)
  - Get threads by topic (with soft-delete filter)
  - Get single thread by ID
  - Update thread (title, description, status, priority)
  - Soft-delete thread
- Create CRUD actions/handlers for Comments:
  - Create comment (linked to topic or thread via parentType/parentId)
  - Get comments by parent
  - Update comment content
  - Soft-delete comment
- Create system comment generation logic:
  - Auto-create system comment when status changes
  - Auto-create system comment when priority changes
  - Auto-create system comment when description is updated
- Input validation (zod or similar)
- Consistent error handling and response shapes

## Completed

- ✅ Decisions made: Used Server Actions for all CRUD operations.
- ✅ Implemented Topic Server Actions in `lib/actions/topics.ts`.
- ✅ Implemented Thread Server Actions in `lib/actions/threads.ts` with automated system comments for changes in status, priority, description, or title.
- ✅ Implemented Comment Server Actions in `lib/actions/comments.ts`.
- ✅ Added Zod validation schemas in `lib/validation/index.ts`.
- ✅ Integrated `ulid` for ID generation.
- ✅ Integrated Next.js `revalidatePath` for cache invalidation.

## Files Created

### Code

- [lib/validation/index.ts](lib/validation/index.ts) — Zod validation schemas.
- [lib/actions/topics.ts](lib/actions/topics.ts) — Server actions for Topics.
- [lib/actions/threads.ts](lib/actions/threads.ts) — Server actions for Threads (including system comment logic).
- [lib/actions/comments.ts](lib/actions/comments.ts) — Server actions for Comments.

### Documentation

- [/.agent/api/actions.md](.agent/api/actions.md) — Documentation for the API layer.

## Next Steps

1. Proceed to Task 04 — File Upload System
