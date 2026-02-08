# File Upload System

The file upload system handles polymorphic attachments for topics, threads, and comments, primarily focusing on images for markdown content.

## Purpose

- Store images and attachments on the filesystem.
- Maintain database records for each attachment.
- Provide routes for uploading, serving, and deleting files.
- Support bulk cleanup of attachments from resolved threads.

## Location

- API Routes:
  - [app/api/upload/route.ts](app/api/upload/route.ts) (Upload)
  - [app/api/attachments/[id]/route.ts](app/api/attachments/%5Bid%5D/route.ts) (Delete)
  - [app/api/attachments/cleanup/route.ts](app/api/attachments/cleanup/route.ts) (Bulk Cleanup)
- Serving Route: [app/uploads/[...path]/route.ts](app/uploads/%5B...path%5D/route.ts)
- Server Actions: [lib/actions/attachments.ts](lib/actions/attachments.ts)
- Validation: [lib/validation/index.ts](lib/validation/index.ts)

## Configuration

- `UPLOADS_DIR` environment variable: Absolute path to the storage directory.
- Default path: `./public/uploads`.
- In Docker, a volume should be mounted at this path.

## Usage

### Uploading

POST to `/api/upload` with `multipart/form-data`:

- `files`: One or more files.
- `parentType`: "topic", "thread", or "comment".
- `parentId`: ID of the parent entity.
- `uploadedBy`: Name of the user.

### Serving

Files are served via `/uploads/{year-month}/{filename}`.

### Cleanup

POST to `/api/attachments/cleanup` to remove files from the filesystem and database associated with resolved threads.

## Related

- [db/schema.ts](db/schema.ts) (attachments table)
- [lib/actions/attachments.ts](lib/actions/attachments.ts) (CRUD logic)
