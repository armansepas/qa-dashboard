# QA Dashboard – Rules & Constitution

This file is the **fixed constitution** / source of truth for this project.  
**Do not** edit casually. All major decisions about structure, conventions, UX and philosophy live here.

---

## Project Purpose

Lightweight internal QA dashboard — the communication bridge between QA team and developers.

- Structured place to report bugs, UI/UX issues, questions, regressions, suggestions
- Replace scattered Slack messages, Google Docs, random screenshots, email threads
- **No authentication** — identity is just a name stored in localStorage

---

## Core Constraints & Philosophy

- Desktop-first experience (minimal mobile/responsive effort)
- Feels local-first (fast, instant interactions)
- No real-time / websockets / push notifications in MVP
- No email, no user accounts, no invites
- SQLite database + filesystem storage for images (Docker volume)
- **Soft deletes** almost everywhere — hard DELETE is exception
- All rich text fields (descriptions, comments) are **markdown**
- pnpm package manager

---

## Tech Stack (Locked)

- **Next.js 16 latest** (App Router)
- **Drizzle ORM + SQLite** (better-sqlite3 driver preferred)
- **TypeScript** — strict mode, heavy type usage
- **Tailwind CSS** + shadcn/ui components
- **lucide-react** icons
- **Markdown**: remark / rehype pipeline (or shadcn markdown component)
- **ID generation**: **ulid** or **cuid2** (no auto-increment IDs)
- **File uploads** → filesystem (mounted Docker volume at `/uploads`)

---

## Data Model – Core Entities

All rich text fields are **markdown**.

### Common Base Entity Structure

Every entity includes these fields:

- `id` (string) — ulid or cuid2
- `createdBy` (string) — name from localStorage
- `createdAt` (Date)
- `updatedAt` (Date)
- `isDeleted` (boolean) — soft delete flag

### Topic

- `id` (string)
- `title` (string) — plain text, short name
- `description` (string) — markdown (context, goals, known issues, requirements)
- `createdBy`, `createdAt`, `updatedAt`, `isDeleted`

### Thread (1 → many inside Topic)

- `id` (string)
- `topicId` (string)
- `title` (string) — plain text
- `description` (string) — markdown (Observed vs Expected, Steps to Reproduce, environment, logs)
- `priority` (enum) — low | medium | high | urgent
- `status` (enum) — open | inProgress | resolved | wontfix | duplicate | blocked | devRejected | prodRejected
- `createdBy`, `createdAt`, `updatedAt`, `isDeleted`

### Comment (can belong to Topic or Thread)

- `id` (string)
- `parentType` (string) — "topic" | "thread"
- `parentId` (string)
- `content` (string) — markdown (main message body)
- `createdBy`, `createdAt`, `updatedAt`, `isDeleted`

### Attachment (polymorphic — can be attached to Topic / Thread / Comment)

- `id` (string)
- `parentType` (string) — "topic" | "thread" | "comment"
- `parentId` (string)
- `filename` (string)
- `path` (string) — relative inside volume: /uploads/2026-02/abc123.jpg
- `mimeType` (string)
- `size` (number) — bytes
- `uploadedBy` (string)
- `uploadedAt` (Date)

---

## Rich Text & Image Handling Rules

Every place where user can write text (description of topic, description of thread, comment input) must have:

- **Markdown-capable editor** (textarea + preview or WYSIWYG-like component)
- **Image upload capability** directly next to / inside the input area
- **Support for multiple images** in one description/comment

### Image Upload Flow

- Images are **not** embedded in markdown as base64
- Images are uploaded to filesystem
- Uploaded files get a public path (e.g. `/uploads/…`)
- In markdown user pastes / inserts: `![alt text](/uploads/2026-02/abc123.jpg)`
- The editor should help generate this syntax after successful upload
- inside main dashboard there should be a button to remove resolved qa issues which removes the images from filesystem in bulk .
- users can remove each image too .

### Upload Methods

- **Drag & drop**, **copy-paste** and **click-to-upload** must all be supported
- Image preview should appear inside the editor (both while typing and in final rendered view)

---

## Important Behavioral Rules

- **Everything is editable**: title, description, priority, status, comment content
- **Everything is (soft) deletable**
- When **status**, **priority** or **description** of a Thread is changed → automatically create a **system comment**

### System Comment Examples

- "John changed status to inProgress"
- "Sarah raised priority to urgent"
- "Mike updated the description"

**All edits** (except adding new comments) should leave a trace via these automatic comments.

---

## Color Scheme & UI Conventions

- **Main colors**: white background + black text
- **Success / resolved / green actions**: green
- **Errors / rejected / danger**: red
- **Warnings / urgent / high priority**: yellow / amber
- **Info / in progress / medium**: blue

---

## Home Page / Dashboard – Core Elements

### Key Metrics Cards / Numbers

- Total Topics
- Total Threads
- Threads by status (open, inProgress, resolved…)
- Threads by priority

### Activity Feed

- 5 most recently active Threads (by last comment or update)
- 5 most recently active Topics

### Search

- Global search bar (searches titles, markdown content of descriptions & comments)

---

## Features – Suggested MVP Priority Order

1. Create / view / edit / delete **Topics** (with markdown description + images)
2. Create / view / edit / delete **Threads** (with markdown description + images)
3. Markdown rendering + editor with integrated image upload
4. Add / edit / delete **comments** (markdown + multiple images)
5. Status & priority changes → automatic system comment
6. Image upload, preview and insertion into markdown
7. Dashboard with metrics + recent activity
8. Global full-text-ish search
9. Soft-delete UI + toggle to show deleted items

---

## Deployment

- **Single Docker container** (Node + SQLite)
- **Two named volumes**:
  - SQLite database file
  - `/uploads` folder for all attachments
- Easy to run locally and on small internal server / VPS

---

---

# Agent Workflow & Development Guidelines

---

## Development Instructions

There will be documentation markdown files for everything in `/agent-docs` folder. Before doing any editing or creating files, you should:

1. **Double-check the docs**
2. **Read the related code** based on the docs given
3. **Only then** you are allowed to change any code

### Code Organization Principles

- Code should **not be too long** in one file
- Just like the docs, each file should be **focused on one topic overall**
- Code should be **well commented**
- Organize into **related folders**
- **Keep the structure** of the project folders

---

## Documentation Rules

### 1. Be Brief

MD files should contain **ONLY necessary information**

### 2. No Code Examples

**Never include code snippets** in docs — reference the actual code files instead

### 3. Single Topic

Each MD file covers **ONE specific topic**

### 4. Reference-Based

**Link to code files** and other docs, don't duplicate content

### 5. Structure Template

Every documentation file should follow this structure:

**What it is** (brief)  
**Where to find it** (file references)  
**Links to related docs/code**

---

## Agent Workflow for Tasks

When you receive a task from `/.agent/tasks/[task-name].md`:

### Phase 1: Task Reading

- Read the task file completely
- Read this constitution document (start.md)
- Read any related documentation referenced in task
- Read relevant code files to understand current state

### Phase 2: Planning

- Use TodoWrite tool to create task list
- Break down task into specific, actionable steps
- Mark first task as `in_progress`

### Phase 3: Execution

- Work on **ONE task at a time**
- Mark current task `in_progress` before starting
- Mark task `completed` immediately after finishing
- **Never batch completions** — complete tasks one by one
- Follow documentation rules when creating docs

### Phase 4: Documentation

When creating/updating docs:

- Create separate files for different topics in `/.agent/[category]/`
- Keep each doc focused on **ONE topic**
- Reference code files, **don't duplicate code**
- Use the standard structure template (see Documentation Rules above)

### Phase 5: Task Completion

Update the task file with:

- **Status**: ✅ COMPLETED
- **Requirements** (what was asked)
- **Completed** (what was done)
- **Files Created** (list of new files)
- **Next Steps** (what comes after)

---

## Task File Format Template

Every task file should follow this format:

**# Task: [Task Name]**

**## Status**: ✅ COMPLETED or 🔄 IN PROGRESS or ⏳ PENDING

**## Requirements**

- Requirement 1
- Requirement 2

**## Completed**

- ✅ Item 1
- ✅ Item 2

**## Files Created**

**### Code**

- `/path/to/file.ts` — Description

**### Documentation**

- `/agent-docs/category/doc.md`

**## Next Steps**

1. Next action
2. Another action

---

## Key Development Principles

### 1. Read First

**Always read** existing code/docs before making changes

### 2. TodoWrite

Use for tracking multi-step tasks

### 3. One Topic = One File

Split documentation by topic

### 4. Reference, Don't Duplicate

Link to code, don't copy it

### 5. Update Task File

Always update task status when complete

### 6. Bite-Sized Files

Keep files focused and small — one responsibility per file

### 7. Well-Commented Code

Every file should have clear comments explaining its purpose and key logic

### 8. Maintain Structure

Respect the existing project folder structure

---

## README Requirements

Every major feature or module should have a README that includes:

- **Purpose**: What this module/feature does
- **Location**: Where the code files are
- **Dependencies**: What it depends on
- **Usage**: How to use it (reference actual code, don't duplicate)
- **Related**: Links to related docs and code files

**Keep READMEs brief** — they should be quick reference guides, not tutorials.

---

## File Organization

- `/agent-docs/tasks/` — All task definitions and tracking
- `/agent-docs/[category]/` — Feature/module documentation
- Keep documentation **parallel to code structure**
- One markdown file per topic/feature
- Use clear, descriptive filenames

---

**END OF CONSTITUTION**
