# QA Dashboard

Lightweight internal QA dashboard — the communication bridge between QA team and developers.

## Features

- **Topics & Threads**: Organize communication into high-level topics and detailed issue threads.
- **Rich Text**: Full Markdown support for descriptions and comments.
- **Image Handling**: Drag & drop, copy-paste, and click-to-upload support. Images are stored on the filesystem.
- **Collaboration**: Identity-based (localStorage) name system - no auth required.
- **System Traceability**: Automatic system comments for status, priority, and description changes.
- **Local-first feel**: Fast interactions, optimistic-like updates with toasts, and global search.
- **Maintenance**: Bulk cleanup of resolved issues and their associated image files.

## Tech Stack

- **Next.js 15+** (App Router)
- **Drizzle ORM + SQLite** (LibSQL)
- **TypeScript**
- **Tailwind CSS 4** + shadcn/ui
- **lucide-react** icons
- **ULID** for IDs

## Development

```bash
pnpm install
pnpm db:push
pnpm dev
```

## Docker Deployment (Production)

This project is built for easy deployment via Docker with persistent volumes for data and uploads.

### Running with Docker Compose

1. **Build and start**:
   ```bash
   docker compose up -d --build
   ```
2. **Access**: [http://localhost:3000](http://localhost:3000)

### Volumes

- `qa_data`: SQLite database (`/app/data/sqlite.db`)
- `qa_uploads`: All uploaded attachments (`/app/uploads`)

## Project Structure

- `app/`: Next.js App Router (Pages, API routes)
- `components/`: React components (UI and Shared)
- `lib/`: Actions, DB config, validation, and utils
- `db/`: Schema and migrations
- `public/`: Static assets
- `.agent/`: Internal project constitution and task tracking

---

_Built with focus on speed and simplicity._
