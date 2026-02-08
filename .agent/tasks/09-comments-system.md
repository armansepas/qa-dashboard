# Task 09: Comments System UI

## Status: ⏳ PENDING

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

## Files Created

### Code

### Documentation

## Next Steps

1. Proceed to Task 10 — Dashboard Home Page
