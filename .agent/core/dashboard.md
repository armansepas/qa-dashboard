# Dashboard

The Dashboard provides a high-level overview of the QA process, including key metrics and recent activity feeds.

## Where to find it

- UI: [app/page.tsx](app/page.tsx)
- Server Actions: [lib/actions/dashboard.ts](lib/actions/dashboard.ts)

## Related Docs & Code

- [db/schema.ts](db/schema.ts) — Data models for Topics, Threads, and Comments
- [lib/actions/threads.ts](lib/actions/threads.ts) — Thread creation and updates
- [lib/actions/comments.ts](lib/actions/comments.ts) — Comment creation (affects parent activity)
- [.agent/start.md](.agent/start.md) — UI and color conventions
