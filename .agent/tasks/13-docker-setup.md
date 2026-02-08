# Task 13: Docker & Deployment Setup

## Status: ⏳ PENDING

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

## Files Created

### Code

### Documentation

## Next Steps

1. Proceed to Task 14 — Polish & Final QA
