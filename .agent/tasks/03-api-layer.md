# Task 03: API Layer (Server Actions / Route Handlers)

## Status: ⏳ PENDING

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

## Files Created

### Code

### Documentation

## Next Steps

1. Proceed to Task 04 — File Upload System
