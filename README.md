# QA Dashboard

Lightweight internal QA dashboard — the communication bridge between QA team and developers.

## Tech Stack

- **Next.js 16** (App Router)
- **Drizzle ORM + SQLite**
- **TypeScript** (Strict mode)
- **Tailwind CSS** + shadcn/ui
- **lucide-react** icons
- **CUID2** for IDs

## Development

```bash
pnpm install
pnpm dev
```

## Docker Deployment

This project is ready to be deployed using Docker. It uses a multi-stage build and `docker-compose` for easy setup.

### Prerequisites

- Docker and Docker Compose installed

### Running with Docker Compose

1. **Build and start the container**:
   ```bash
   docker-compose up -d --build
   ```
2. **Access the app**:
   Open [http://localhost:3000](http://localhost:3000)

### Volumes

- `qa_data`: Persists the SQLite database (`/app/data/sqlite.db`)
- `qa_uploads`: Persists all uploaded attachments (`/app/uploads`)

## Project Documentation

Documentation can be found in the `.agent/` and `agent-docs/` directory.
