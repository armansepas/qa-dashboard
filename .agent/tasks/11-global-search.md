# Task 11: Global Search

## Status: ⏳ PENDING

## Requirements

- Add global search bar in the app header/nav (always accessible)
- Search targets:
  - Topic titles and descriptions
  - Thread titles and descriptions
  - Comment content
- Search implementation:
  - SQLite LIKE-based search (or FTS5 if practical)
  - Case-insensitive
  - Search across all non-deleted records
- Search results page (/search?q=...):
  - Grouped by type (Topics, Threads, Comments)
  - Each result shows: title/snippet, parent context, link to detail page
  - Highlight matching text if feasible
- Search UX:
  - Debounced input
  - Loading state while searching
  - Empty state when no results
  - Keyboard shortcut to focus search (Cmd/Ctrl + K suggested)

## Completed

## Files Created

### Code

### Documentation

## Next Steps

1. Proceed to Task 12 — Soft Delete UI & Cleanup
