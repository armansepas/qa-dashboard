# Task 12: Soft Delete UI & Bulk Cleanup

## Status: ⏳ PENDING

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

## Files Created

### Code

### Documentation

## Next Steps

1. Proceed to Task 13 — Docker Setup
