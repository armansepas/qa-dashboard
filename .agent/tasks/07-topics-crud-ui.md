# Task 07: Topics CRUD UI

## Status: ⏳ PENDING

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

## Files Created

### Code

### Documentation

## Next Steps

1. Proceed to Task 08 — Threads CRUD UI
