# Task 04: File Upload System

## Status: ⏳ PENDING

## Requirements

- Create upload API route handler (POST /api/upload)
- Store files on filesystem at /uploads volume path
- Organize uploads by year-month subfolder (e.g., /uploads/2026-02/)
- Generate unique filenames using ulid/cuid2 to prevent collisions
- Return the public URL path after upload (e.g., /uploads/2026-02/abc123.jpg)
- Create Attachment record in database upon successful upload
- Support multiple file uploads in one request
- Serve uploaded files via Next.js static file serving or custom route
- Create delete endpoint for individual attachments:
  - Remove file from filesystem
  - Hard delete or soft-delete the Attachment record
- Create bulk cleanup endpoint:
  - Remove attachments linked to resolved threads
  - Delete actual files from filesystem
- Validate file types (images primarily: jpg, png, gif, webp, svg)
- Validate file size limits
- Handle upload errors gracefully

## Completed

## Files Created

### Code

### Documentation

## Next Steps

1. Proceed to Task 05 — UI Layout & Shell
