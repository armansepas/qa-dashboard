import { z } from "zod";

/**
 * Topic validation schemas
 */
export const createTopicSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1, "Title is required").max(100),
  description: z.string().min(1, "Description is required"),
  createdBy: z.string().min(1, "Creator name is required"),
});

export const updateTopicSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1, "Title is required").max(100).optional(),
  description: z.string().min(1, "Description is required").optional(),
  updatedBy: z.string().min(1, "Updater name is required").optional(),
});

/**
 * Thread validation schemas
 */
export const createThreadSchema = z.object({
  id: z.string().optional(),
  topicId: z.string().min(1),
  title: z.string().min(1, "Title is required").max(200),
  description: z.string().min(1, "Description is required"),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  createdBy: z.string().min(1, "Creator name is required"),
});

export const updateThreadSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(200).optional(),
  description: z.string().min(1).optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
  status: z
    .enum([
      "open",
      "inProgress",
      "resolved",
      "wontfix",
      "duplicate",
      "blocked",
      "devRejected",
      "prodRejected",
    ])
    .optional(),
  updatedBy: z.string().min(1, "Updater name is required"), // Needed for system comments
});

/**
 * Comment validation schemas
 */
export const createCommentSchema = z.object({
  parentType: z.enum(["topic", "thread"]),
  parentId: z.string().min(1),
  content: z.string().min(1, "Comment content is required"),
  createdBy: z.string().min(1, "Creator name is required"),
});

export const updateCommentSchema = z.object({
  id: z.string().min(1),
  content: z.string().min(1, "Comment content is required"),
});

/**
 * Attachment validation schemas
 */
export const createAttachmentSchema = z.object({
  parentType: z.enum(["topic", "thread", "comment"]),
  parentId: z.string().min(1),
  filename: z.string().min(1),
  path: z.string().min(1),
  mimeType: z.string().min(1),
  size: z.number().positive(),
  uploadedBy: z.string().min(1),
});
