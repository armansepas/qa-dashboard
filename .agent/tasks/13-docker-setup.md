# Task 13: Docker & Deployment Setup

## Status: ✅ COMPLETED

## Requirements

- Create Dockerfile:
  - Multi-stage build (deps → build → production)
  - Node.js base image (slim/alpine)
  - pnpm as package manager
  - Copy built Next.js standalone output
  - Expose port 3000
- Create docker-compose.yml:
  - Single service for the app
  - Two named volumes:
    - SQLite database file volume
    - /uploads folder volume for attachments
  - Port mapping (3000:3000)
  - Environment variables (if any)
  - Restart policy
- Create .dockerignore
- Configure Next.js for standalone output (next.config.ts)
- Test that build and run works in Docker
- Document how to run locally with Docker in README

## Completed

- ✅ Created multi-stage Dockerfile with standalone output support
- ✅ Created docker-compose.yml with persistent volumes for DB and uploads
- ✅ Created .dockerignore to exclude local assets
- ✅ Configured next.config.ts for standalone output
- ✅ Integrated drizzle-kit migrations into the container startup via entrypoint.sh
- ✅ Updated README.md with Docker instructions

## Files Created

### Code

- [Dockerfile](Dockerfile) — Multi-stage build for production
- [docker-compose.yml](docker-compose.yml) — Orchestration for app and volumes
- [.dockerignore](.dockerignore) — Docker build exclusions
- [entrypoint.sh](entrypoint.sh) — Startup script for migrations and app
- [next.config.ts](next.config.ts) — Updated for standalone output

### Documentation

- [README.md](README.md) — Added Docker deployment section

## Next Steps

1. Proceed to Task 14 — Polish & Final QA
