# Topics

Topics are high-level categories for discussions and issues. They group multiple Threads together.

## Purpose

To organize QA issues into logical areas (e.g., "Mobile App", "Checkout Flow", "API Regressions").

## Location

- Schema: [db/schema.ts](db/schema.ts)
- Server Actions: [lib/actions/topics.ts](lib/actions/topics.ts)
- List Page: [app/topics/page.tsx](app/topics/page.tsx)
- Detail Page: [app/topics/[id]/page.tsx](app/topics/[id]/page.tsx)
- Create Dialog: [components/shared/topic-dialog.tsx](components/shared/topic-dialog.tsx)

## Features

- **Markdown Support**: Topic descriptions support full markdown including image uploads.
- **Inline Editing**: Title can be edited inline on the detail page.
- **Audit Trail**: Changes to description or title trigger automatic system comments.
- **Soft Delete**: Topics are never fully removed; they are flagged as deleted.
- **Thread Tracking**: Displays the number of active threads within each topic.

## Related

- [Threads](threads.md)
- [Markdown Editor](../core/markdown-editor.md)
