# Task 08: Threads CRUD UI

## Status: ✅ COMPLETED

## Requirements

- Create Thread detail page (/topics/[topicId]/threads/[threadId]):
  - Display thread title (inline editable)
  - Display thread description (markdown rendered, click to edit)
  - Status badge with dropdown to change status
  - Priority badge with dropdown to change priority
  - Comments section below (Task 09)
  - Delete thread button (soft delete with confirmation)
  - Show created by / created at / updated at metadata
  - Breadcrumb: Dashboard > Topic Name > Thread Title
- Create Thread create form (modal or page):
  - Title input (plain text)
  - Description input (MarkdownEditor with image upload)
  - Priority selector (low | medium | high | urgent)
  - Status defaults to "open"
  - Submit creates thread linked to topic, createdBy from localStorage
- Create Thread edit functionality:
  - Inline edit for title
  - MarkdownEditor for description editing
  - Status change → auto system comment
  - Priority change → auto system comment
  - Description change → auto system comment
- Thread list within Topic detail page:
  - Show title, status badge, priority badge, created by, date
  - Filter/sort by status, priority
  - Color-coded badges per constitution color scheme
- Soft delete with confirmation dialog

## Completed

- ✅ Implemented `ThreadDialog` for creating new threads with pre-generated ULID for image uploads.
- ✅ Updated `TopicDetailClient` to list threads with filtering (status/priority) and sorting.
- ✅ Created `ThreadPage` and `ThreadDetailClient` for the detail view at `/topics/[id]/threads/[threadId]`.
- ✅ Implemented inline editing for thread title and description (markdown).
- ✅ Implemented status and priority selection with automatic system comments (via server action).
- ✅ Added soft-delete functionality for threads with confirmation dialog.
- ✅ Implemented breadcrumbs: Topics > [Topic Title] > [Thread Title].
- ✅ Created `Badge` UI component.
- ✅ Updated `createThread` action and schema to support client-side ID generation.

## Files Created

### Code

- `/app/topics/[id]/threads/[threadId]/page.tsx` — Thread detail server component
- `/app/topics/[id]/threads/[threadId]/thread-detail-client.tsx` — Thread detail client component
- `/components/shared/thread-dialog.tsx` — Thread creation dialog
- `/components/ui/badge.tsx` — Badge UI component

## Next Steps

1. Proceed to Task 09 — Comments System UI
