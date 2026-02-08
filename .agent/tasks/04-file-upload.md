# Task 04: File Upload System

## Status: ✅ COMPLETED

## Requirements

- ✅ Create upload API route handler (POST /api/upload)
- ✅ Store files on filesystem at /uploads volume path
- ✅ Organize uploads by year-month subfolder (e.g., /uploads/2026-02/)
- ✅ Generate unique filenames using ulid/cuid2 to prevent collisions
- ✅ Return the public URL path after upload (e.g., /uploads/2026-02/abc123.jpg)
- ✅ Create Attachment record in database upon successful upload
- ✅ Support multiple file uploads in one request
- ✅ Serve uploaded files via Next.js static file serving or custom route
- ✅ Create delete endpoint for individual attachments:
  - Remove file from filesystem
  - Hard delete or soft-delete the Attachment record
- ✅ Create bulk cleanup endpoint:
  - Remove attachments linked to resolved threads
  - Delete actual files from filesystem
- ✅ Validate file types (images primarily: jpg, png, gif, webp, svg)
- ✅ Validate file size limits
- ✅ Handle upload errors gracefully

## Completed

- ✅ Implemented validation schemas for attachments in `lib/validation/index.ts`.
- ✅ Created `lib/actions/attachments.ts` with server actions for CRUD and cleanup.
- ✅ Created `app/api/upload/route.ts` for handling file uploads.
- ✅ Created `app/uploads/[...path]/route.ts` for serving files from the volume.
- ✅ Created `app/api/attachments/[id]/route.ts` for deleting single attachments.
- ✅ Created `app/api/attachments/cleanup/route.ts` for bulk cleanup.
- ✅ Added documentation in `/.agent/core/file-upload.md`.

## Files Created

### Code

- `lib/actions/attachments.ts` — Server actions for attachments
- `app/api/upload/route.ts` — Upload API handler
- `app/uploads/[...path]/route.ts` — Custom file serving route
- `app/api/attachments/[id]/route.ts` — Single delete API
- `app/api/attachments/cleanup/route.ts` — Bulk cleanup API

### Documentation

- `/.agent/core/file-upload.md`

## Next Steps

1. Proceed to Task 05 — UI Layout & Shell
