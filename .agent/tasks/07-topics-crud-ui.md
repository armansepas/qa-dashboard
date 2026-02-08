# Task 07: Topics CRUD UI

## Status: ✅ COMPLETED

## Requirements

- Create Topics list page (/topics):
  - Display all non-deleted topics in a list/card layout
  - Show title, created by, created date, thread count
  - Link each topic to its detail page
  - "New Topic" button
- Create Topic detail page (/topics/[id]):
  - Display topic title (inline editable)
  - Display topic description (markdown rendered, click to edit)
  - Show list of threads under this topic
  - "New Thread" button
  - Delete topic button (soft delete with confirmation)
  - Show created by / created at metadata
- Create Topic create form:
  - Title input (plain text)
  - Description input (MarkdownEditor with image upload)
  - Submit creates topic with createdBy from localStorage
- Create Topic edit functionality:
  - Inline edit for title
  - MarkdownEditor for description editing
  - Save triggers system comment if description changed
- Soft delete with confirmation dialog

## Completed

- ✅ Enhanced `getTopics` server action to include thread counts.
- ✅ Updated `createTopic` to allow client-generated IDs for better attachment linking.
- ✅ Implemented system comments in `updateTopic` when title or description changes.
- ✅ Created Topics list page (`/topics`) with card layout and "New Topic" dialog.
- ✅ Created Topic detail page (`/topics/[id]`) with inline title editing and markdown description editing.
- ✅ Integrated `MarkdownEditor` with image upload support for both creation and editing.
- ✅ Implemented soft delete with confirmation dialog on the topic detail page.
- ✅ Updated Dashboard (`/`) to show real topic statistics and recent activity.

## Files Created

### Code

- `app/topics/page.tsx` — Topics list page
- `app/topics/topics-list-client.tsx` — Client components for topics list
- `app/topics/[id]/page.tsx` — Topic detail page
- `app/topics/[id]/topic-detail-client.tsx` — Client components for topic detail
- `components/shared/topic-dialog.tsx` — Reusable dialog for creating topics
- `lib/actions/dashboard.ts` — Server actions for dashboard metrics and activity

### Documentation

- `/.agent/features/topics.md` (To be created)

## Next Steps

1. Proceed to Task 08 — Threads CRUD UI
