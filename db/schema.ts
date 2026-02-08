import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

/**
 * Shared base fields for all entities
 */
const baseColumns = {
  id: text("id").primaryKey(),
  createdBy: text("created_by").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
  isDeleted: integer("is_deleted", { mode: "boolean" })
    .notNull()
    .default(false),
};

/**
 * Topics: High-level categories for discussions and issues
 */
export const topics = sqliteTable("topics", {
  ...baseColumns,
  title: text("title").notNull(),
  description: text("description").notNull(), // Markdown
});

/**
 * Threads: Specific issues, bugs, or questions within a Topic
 */
export const threads = sqliteTable("threads", {
  ...baseColumns,
  topicId: text("topic_id")
    .notNull()
    .references(() => topics.id),
  title: text("title").notNull(),
  description: text("description").notNull(), // Markdown
  priority: text("priority", { enum: ["low", "medium", "high", "urgent"] })
    .notNull()
    .default("medium"),
  status: text("status", {
    enum: [
      "open",
      "inProgress",
      "resolved",
      "wontfix",
      "duplicate",
      "blocked",
      "devRejected",
      "prodRejected",
    ],
  })
    .notNull()
    .default("open"),
});

/**
 * Comments: Discussions belonging to a Topic or a Thread
 */
export const comments = sqliteTable("comments", {
  ...baseColumns,
  parentType: text("parent_type", { enum: ["topic", "thread"] }).notNull(),
  parentId: text("parent_id").notNull(),
  content: text("content").notNull(), // Markdown
});

/**
 * Attachments: Files (mostly images) attached to Topic, Thread, or Comment
 */
export const attachments = sqliteTable("attachments", {
  id: text("id").primaryKey(),
  parentType: text("parent_type", {
    enum: ["topic", "thread", "comment"],
  }).notNull(),
  parentId: text("parent_id").notNull(),
  filename: text("filename").notNull(),
  path: text("path").notNull(), // e.g. /uploads/2026-02/abc123.jpg
  mimeType: text("mime_type").notNull(),
  size: integer("size").notNull(), // bytes
  uploadedBy: text("uploaded_by").notNull(),
  uploadedAt: integer("uploaded_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
  isDeleted: integer("is_deleted", { mode: "boolean" })
    .notNull()
    .default(false),
});

// Types
export type Topic = typeof topics.$inferSelect;
export type NewTopic = typeof topics.$inferInsert;

export type Thread = typeof threads.$inferSelect;
export type NewThread = typeof threads.$inferInsert;

export type Comment = typeof comments.$inferSelect;
export type NewComment = typeof comments.$inferInsert;

export type Attachment = typeof attachments.$inferSelect;
export type NewAttachment = typeof attachments.$inferInsert;
