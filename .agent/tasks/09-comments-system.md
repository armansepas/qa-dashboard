# Task 09: Comments System UI

## Status: ✅ COMPLETED

## Requirements

- Create Comments section component (used on Topic and Thread detail pages):
  - List all comments for a given parentType + parentId
  - Each comment shows: author, timestamp, markdown-rendered content
  - Distinguish between user comments and system comments visually
  - System comments styled differently (muted, italic, smaller)
- Create comment input area:
  - MarkdownEditor with image upload
  - Submit button
  - createdBy from localStorage
- Comment editing:
  - Click to edit existing comment (only user comments, not system)
  - MarkdownEditor opens in edit mode
  - Save / Cancel buttons
- Comment deletion:
  - Soft delete with confirmation
  - Deleted comments show "[deleted]" placeholder or hidden with toggle
- System comments:
  - Auto-generated, cannot be edited or deleted by users
  - Clear visual distinction from user comments
- Comments ordered chronologically (oldest first)

## Completed

- ✅ Created reusable `Comments` component in [components/shared/comments.tsx](components/shared/comments.tsx)
- ✅ Implemented visual distinction for System comments (italic, muted style)
- ✅ Integrated `MarkdownEditor` with image upload for new comments and editing
- ✅ Added Edit and Delete functionality for user-authored comments
- ✅ Added soft-delete with confirmation dialog
- ✅ Integrated `Comments` component into Topic detail page ([app/topics/[id]/topic-detail-client.tsx](app/topics/[id]/topic-detail-client.tsx))
- ✅ Integrated `Comments` component into Thread detail page ([app/topics/[id]/threads/[threadId]/thread-detail-client.tsx](app/topics/[id]/threads/[threadId]/thread-detail-client.tsx))

## Files Created

### Code

- [/home/arman/arman/code/other/qa-dashboard/components/shared/comments.tsx](components/shared/comments.tsx) — Main comments list and input component

### Documentation

- (No new documentation files created as the logic is self-contained in the component and actions)

## Next Steps

1. Proceed to Task 10 — Dashboard Home Page
