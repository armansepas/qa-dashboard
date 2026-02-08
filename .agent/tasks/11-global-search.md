# Task 11: Global Search

## Status: ✅ COMPLETED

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

- ✅ Implemented global search server action using SQLite LIKE.
- ✅ Created `GlobalSearch` component with Cmd/Ctrl + K shortcut.
- ✅ Integrated search bar into the main layout header.
- ✅ Created search results page with grouping, context, and highlighting.
- ✅ Added "Empty state" handling when no results are found.

## Files Created

### Code

- [lib/actions/search.ts](lib/actions/search.ts) — Search server action.
- [components/shared/global-search.tsx](components/shared/global-search.tsx) — Search bar component.
- [app/search/page.tsx](app/search/page.tsx) — Search results page.

### Documentation

- [.agent/features/global-search.md](.agent/features/global-search.md)

## Next Steps

1. Proceed to Task 12 — Soft Delete UI & Cleanup
