"use server";

import { db } from "@/lib/db";
import { attachments, threads, comments, topics } from "@/db/schema";
import { createAttachmentSchema } from "@/lib/validation";
import { eq, and, inArray, desc } from "drizzle-orm";
import { ulid } from "ulid";
import fs from "fs/promises";
import path from "path";
import { revalidatePath } from "next/cache";

// Base uploads directory - should be matched with Docker volume in production
const UPLOADS_ROOT =
  process.env.UPLOADS_DIR || path.join(process.cwd(), "public", "uploads");

/**
 * Maps a public path (e.g. /uploads/2026-02/abc.jpg) to a filesystem path.
 */
function mapPublicToFsPath(publicPath: string): string {
  // If the public path starts with /uploads, we strip it and join with UPLOADS_ROOT
  if (publicPath.startsWith("/uploads/")) {
    const relativePart = publicPath.replace("/uploads/", "");
    return path.join(UPLOADS_ROOT, relativePart);
  }
  // Fallback (should not happen if conventions are followed)
  return path.join(process.cwd(), "public", publicPath);
}

/**
 * Create a new attachment record in DB
 */
export async function createAttachment(input: any) {
  const validated = createAttachmentSchema.safeParse(input);
  if (!validated.success) {
    return { error: validated.error.format() };
  }

  const id = ulid();

  try {
    const [newAttachment] = await db
      .insert(attachments)
      .values({
        id,
        ...validated.data,
      })
      .returning();

    // Revalidate paths for the parent
    const { parentType, parentId } = validated.data;
    if (parentType === "topic") {
      revalidatePath(`/topics/${parentId}`);
    } else if (parentType === "thread") {
      const [thread] = await db
        .select()
        .from(threads)
        .where(eq(threads.id, parentId))
        .limit(1);
      if (thread) {
        revalidatePath(`/topics/${thread.topicId}/threads/${parentId}`);
        revalidatePath(`/topics/${thread.topicId}`);
      }
    } else if (parentType === "comment") {
      const [comment] = await db
        .select()
        .from(comments)
        .where(eq(comments.id, parentId))
        .limit(1);
      if (comment) {
        if (comment.parentType === "topic") {
          revalidatePath(`/topics/${comment.parentId}`);
        } else {
          const [thread] = await db
            .select()
            .from(threads)
            .where(eq(threads.id, comment.parentId))
            .limit(1);
          if (thread)
            revalidatePath(
              `/topics/${thread.topicId}/threads/${comment.parentId}`,
            );
        }
      }
    }

    return { data: newAttachment };
  } catch (error) {
    console.error("Failed to create attachment record:", error);
    return { error: "Failed to create attachment record" };
  }
}

/**
 * Get attachments for a specific parent (topic, thread, or comment)
 */
export async function getAttachments(
  parentType: "topic" | "thread" | "comment",
  parentId: string,
) {
  try {
    const results = await db
      .select()
      .from(attachments)
      .where(
        and(
          eq(attachments.parentType, parentType),
          eq(attachments.parentId, parentId),
          eq(attachments.isDeleted, false),
        ),
      )
      .orderBy(desc(attachments.uploadedAt));

    return { data: results };
  } catch (error) {
    console.error(
      `Failed to get attachments for ${parentType} ${parentId}:`,
      error,
    );
    return { error: "Failed to fetch attachments" };
  }
}

/**
 * Delete a single attachment and update parent markdown content
 */
export async function deleteAttachmentAndRemediate(id: string) {
  try {
    // 1. Get attachment info
    const [attachment] = await db
      .select()
      .from(attachments)
      .where(eq(attachments.id, id))
      .limit(1);

    if (!attachment) {
      return { error: "Attachment not found" };
    }

    // 2. Remove file from filesystem
    const filePath = mapPublicToFsPath(attachment.path);
    try {
      await fs.unlink(filePath);
    } catch (fsError) {
      console.warn(`File not found on disk: ${filePath}`, fsError);
    }

    // 3. Update parent markdown content if possible
    const { parentType, parentId, path: attachmentPath } = attachment;

    // Regex to match markdown image with this path
    // Escaping common markdown/url characters in the path
    const escapedPath = attachmentPath.replace(
      /[-\/\\^$*+?.()|[\]{}]/g,
      "\\$&",
    );
    const imageMarkdownRegex = new RegExp(
      `!\\[.*?\\]\\(${escapedPath}\\)`,
      "g",
    );

    if (parentType === "topic") {
      const [topic] = await db
        .select()
        .from(topics)
        .where(eq(topics.id, parentId))
        .limit(1);
      if (topic && imageMarkdownRegex.test(topic.description)) {
        const newDescription = topic.description.replace(
          imageMarkdownRegex,
          "",
        );
        await db
          .update(topics)
          .set({ description: newDescription, updatedAt: new Date() })
          .where(eq(topics.id, parentId));
        revalidatePath(`/topics/${parentId}`);
      }
    } else if (parentType === "thread") {
      const [thread] = await db
        .select()
        .from(threads)
        .where(eq(threads.id, parentId))
        .limit(1);
      if (thread) {
        if (imageMarkdownRegex.test(thread.description)) {
          const newDescription = thread.description.replace(
            imageMarkdownRegex,
            "",
          );
          await db
            .update(threads)
            .set({ description: newDescription, updatedAt: new Date() })
            .where(eq(threads.id, parentId));
        }
        revalidatePath(`/topics/${thread.topicId}/threads/${parentId}`);
        revalidatePath(`/topics/${thread.topicId}`);
      }
    } else if (parentType === "comment") {
      const [comment] = await db
        .select()
        .from(comments)
        .where(eq(comments.id, parentId))
        .limit(1);
      if (comment) {
        if (imageMarkdownRegex.test(comment.content)) {
          const newContent = comment.content.replace(imageMarkdownRegex, "");
          await db
            .update(comments)
            .set({ content: newContent, updatedAt: new Date() })
            .where(eq(comments.id, parentId));
        }
        if (comment.parentType === "topic") {
          revalidatePath(`/topics/${comment.parentId}`);
        } else {
          const [thread] = await db
            .select()
            .from(threads)
            .where(eq(threads.id, comment.parentId))
            .limit(1);
          if (thread)
            revalidatePath(
              `/topics/${thread.topicId}/threads/${comment.parentId}`,
            );
        }
      }
    }

    // 4. Hard delete record
    await db.delete(attachments).where(eq(attachments.id, id));

    return { success: true };
  } catch (error) {
    console.error(`Failed to delete attachment ${id}:`, error);
    return { error: "Failed to delete attachment" };
  }
}

/**
 * Delete a single attachment (deprecated: use deleteAttachmentAndRemediate)
 */
export async function deleteAttachment(id: string) {
  return deleteAttachmentAndRemediate(id);
}

/**
 * Bulk cleanup attachments from resolved threads
 */
export async function cleanupResolvedAttachments() {
  try {
    // 1. Find all resolved threads
    const resolvedThreads = await db
      .select({ id: threads.id })
      .from(threads)
      .where(eq(threads.status, "resolved"));

    if (resolvedThreads.length === 0) {
      return { data: { deletedCount: 0 } };
    }

    const threadIds = resolvedThreads.map((t) => t.id);

    // 2. Find all attachments linked to these threads
    // This includes attachments where parentType = 'thread' AND parentId IN threadIds
    // OR parentType = 'comment' AND parentId IN (SELECT id FROM comments WHERE parentId IN threadIds)

    const threadAttachments = await db
      .select({ id: attachments.id })
      .from(attachments)
      .where(
        and(
          eq(attachments.parentType, "thread"),
          inArray(attachments.parentId, threadIds),
        ),
      );

    // Get comment attachments for these threads
    const commentAttachments = await db
      .select({ id: attachments.id })
      .from(attachments)
      .innerJoin(
        comments,
        and(
          eq(attachments.parentId, comments.id),
          eq(attachments.parentType, "comment"),
        ),
      )
      .where(
        and(
          eq(comments.parentType, "thread"),
          inArray(comments.parentId, threadIds),
        ),
      );

    const allAttachmentIds = [
      ...threadAttachments.map((a) => a.id),
      ...commentAttachments.map((a) => a.id),
    ];

    let deletedCount = 0;
    for (const id of allAttachmentIds) {
      const result = await deleteAttachment(id);
      if (result.success) deletedCount++;
    }

    // 3. Optionally hard delete or marks threads as isDeleted
    // Let's soft-delete them if they aren't already, but the requirement suggests a more permanent cleanup
    // We'll mark them as isDeleted: true just to be safe and clean.
    await db
      .update(threads)
      .set({ isDeleted: true, updatedAt: new Date() })
      .where(inArray(threads.id, threadIds));

    revalidatePath("/");
    revalidatePath("/topics");

    return { data: { deletedCount, threadCount: threadIds.length } };
  } catch (error) {
    console.error("Failed to cleanup resolved attachments:", error);
    return { error: "Failed to cleanup attachments" };
  }
}
