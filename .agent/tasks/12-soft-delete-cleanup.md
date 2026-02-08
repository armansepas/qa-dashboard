# Task 12: Soft Delete UI & Bulk Cleanup

## Status: ✅ COMPLETED

## Requirements

- Add "Show deleted items" toggle on list pages:
  - Topics list: toggle to show/hide soft-deleted topics
  - Threads list: toggle to show/hide soft-deleted threads
  - Comments: toggle to show/hide soft-deleted comments
- Deleted items visual treatment:
  - Strikethrough or muted styling
  - "Restore" button on each deleted item
  - Restore action sets isDeleted = false
- Bulk cleanup feature on Dashboard:
  - Button to "Remove resolved issues"
  - Confirmation dialog explaining what will happen
  - Deletes attachments (actual files from filesystem) for resolved threads
  - Optionally hard-deletes or permanently marks resolved threads
- Individual image removal:
  - Users can remove individual attached images
  - Removes file from filesystem
  - Removes/updates Attachment record
  - Updates markdown content if image was referenced

## Completed

- ✅ Added `includeDeleted` parameter to `getTopics`, `getThreadsByTopic`, and `getComments` actions.
- ✅ Implemented `restoreTopic`, `restoreThread`, and `restoreComment` server actions.
- ✅ Created `RestoreButton` component for easy restoration of soft-deleted items.
- ✅ Added "Show Deleted" toggles to Topic list, Thread list (within Topic detail), and Comments.
- ✅ Implemented visual treatment (muted, line-through, border-dashed) for soft-deleted items.
- ✅ Implemented `cleanupResolvedAttachments` action to delete files and mark resolved threads as deleted.
- ✅ Created `CleanupButton` on the Dashboard for bulk cleanup of resolved issues.
- ✅ Enhanced `deleteAttachment` to automatically remove image references from parent markdown content.
- ✅ Updated `MarkdownEditor` to display current attachments with individual delete buttons.

## Files Created

### Code

- `components/shared/restore-button.tsx` — Button to restore soft-deleted items.
- `components/shared/cleanup-button.tsx` — Dashboard button for bulk cleanup.
- `components/ui/select.tsx` — Shadcn UI Select component (was missing).

### Documentation

- None (updated existing task file)

## Next Steps

1. Proceed to Task 13 — Docker Setup
