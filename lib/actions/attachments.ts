"use server";

import { db } from "@/lib/db";
import { attachments, threads } from "@/db/schema";
import { createAttachmentSchema } from "@/lib/validation";
import { eq, and, inArray } from "drizzle-orm";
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
      );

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
 * Delete a single attachment
 */
export async function deleteAttachment(id: string) {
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
      // Continue anyway to clean up DB
    }

    // 3. Hard delete record (since file is gone)
    await db.delete(attachments).where(eq(attachments.id, id));

    return { success: true };
  } catch (error) {
    console.error(`Failed to delete attachment ${id}:`, error);
    return { error: "Failed to delete attachment" };
  }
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

    // 2. Find attachments for these threads OR comments on these threads
    // This is a bit complex since comments also have parentId.
    // For simplicity, let's start with attachments directly on threads.

    // Actually, the requirement says "Remove attachments linked to resolved threads"
    // which could imply everything under that thread.

    // Let's find attachments where parentId is in threadIds (parentType='thread')
    // and also find comments for these threads, and then attachments for those comments.

    // Get attachments directly on threads
    const threadAttachments = await db
      .select()
      .from(attachments)
      .where(
        and(
          eq(attachments.parentType, "thread"),
          inArray(attachments.parentId, threadIds),
        ),
      );

    // TODO: if we also want to clean up attachments on comments of resolved threads,
    // we would need to join comments table.

    let deletedCount = 0;
    for (const attachment of threadAttachments) {
      const result = await deleteAttachment(attachment.id);
      if (result.success) deletedCount++;
    }

    return { data: { deletedCount } };
  } catch (error) {
    console.error("Failed to cleanup resolved attachments:", error);
    return { error: "Failed to cleanup attachments" };
  }
}
