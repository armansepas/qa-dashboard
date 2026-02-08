# Global Search

The Global Search feature allows users to search for content across Topics, Threads, and Comments. It is always accessible from the application header and supports keyboard shortcuts for quick access.

## Where to find it

- Search Bar Component: [components/shared/global-search.tsx](components/shared/global-search.tsx)
- Search Action: [lib/actions/search.ts](lib/actions/search.ts)
- Search Results Page: [app/search/page.tsx](app/search/page.tsx)
- Global Layout Integration: [app/layout.tsx](app/layout.tsx)

## Related Docs/Code

- Data Schema: [db/schema.ts](db/schema.ts)
- Task Definition: [.agent/tasks/11-global-search.md](.agent/tasks/11-global-search.md)

## Implementation Details

- **Search Scope**:
  - Topics: Title and Description.
  - Threads: Title and Description.
  - Comments: Content.
- **Search Method**: Uses SQLite `LIKE` operator for case-insensitive partial matches.
- **Keyboard Shortcut**: `Cmd+K` or `Ctrl+K` to focus the search bar.
- **Results**: Grouped by type with parent context (e.g., Topic title for a Thread result).
- **Highlighting**: Matching terms are highlighted in the search results page.
- **Filtering**: Only non-deleted items are included in search results.
