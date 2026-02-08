"use server";

import { db } from "@/lib/db";
import { comments, threads, topics } from "@/db/schema";
import { createCommentSchema, updateCommentSchema } from "@/lib/validation";
import { eq, and, asc } from "drizzle-orm";
import { ulid } from "ulid";
import { revalidatePath } from "next/cache";

/**
 * Create a new comment
 */
export async function createComment(input: any) {
  const validated = createCommentSchema.safeParse(input);
  if (!validated.success) {
    return { error: validated.error.format() };
  }

  const { parentType, parentId, content, createdBy } = validated.data;
  const id = ulid();

  try {
    const [newComment] = await db
      .insert(comments)
      .values({
        id,
        parentType,
        parentId,
        content,
        createdBy,
      })
      .returning();

    // Update parent's updatedAt to reflect last activity
    if (parentType === "thread") {
      await db
        .update(threads)
        .set({ updatedAt: new Date() })
        .where(eq(threads.id, parentId));

      // Also update the topic's updatedAt for the thread's topic
      const [thread] = await db
        .select({ topicId: threads.topicId })
        .from(threads)
        .where(eq(threads.id, parentId))
        .limit(1);

      if (thread) {
        await db
          .update(topics)
          .set({ updatedAt: new Date() })
          .where(eq(topics.id, thread.topicId));
      }
    } else if (parentType === "topic") {
      await db
        .update(topics)
        .set({ updatedAt: new Date() })
        .where(eq(topics.id, parentId));
    }

    if (parentType === "topic") {
      revalidatePath(`/topics/${parentId}`);
    } else {
      revalidatePath(`/threads/${parentId}`);
    }

    revalidatePath("/");

    return { data: newComment };
  } catch (error) {
    console.error("Failed to create comment:", error);
    return { error: "Failed to create comment" };
  }
}

/**
 * Get comments by parent (Topic or Thread)
 */
export async function getComments(
  parentType: "topic" | "thread",
  parentId: string,
  includeDeleted = false,
) {
  try {
    const filters = [
      eq(comments.parentType, parentType),
      eq(comments.parentId, parentId),
    ];

    if (!includeDeleted) {
      filters.push(eq(comments.isDeleted, false));
    }

    const list = await db
      .select()
      .from(comments)
      .where(and(...filters))
      .orderBy(asc(comments.createdAt));

    return { data: list };
  } catch (error) {
    console.error(
      `Failed to get comments for ${parentType} ${parentId}:`,
      error,
    );
    return { error: "Failed to fetch comments" };
  }
}

/**
 * Update a comment
 */
export async function updateComment(input: any) {
  const validated = updateCommentSchema.safeParse(input);
  if (!validated.success) {
    return { error: validated.error.format() };
  }

  const { id, content } = validated.data;

  try {
    const [updatedComment] = await db
      .update(comments)
      .set({
        content,
        updatedAt: new Date(),
      })
      .where(eq(comments.id, id))
      .returning();

    if (!updatedComment) {
      return { error: "Comment not found or update failed" };
    }

    if (updatedComment.parentType === "topic") {
      revalidatePath(`/topics/${updatedComment.parentId}`);
    } else {
      revalidatePath(`/threads/${updatedComment.parentId}`);
    }

    return { data: updatedComment };
  } catch (error) {
    console.error(`Failed to update comment ${id}:`, error);
    return { error: "Failed to update comment" };
  }
}

/**
 * Soft-delete a comment
 */
export async function deleteComment(id: string) {
  try {
    const [deletedComment] = await db
      .update(comments)
      .set({
        isDeleted: true,
        updatedAt: new Date(),
      })
      .where(eq(comments.id, id))
      .returning();

    if (deletedComment) {
      if (deletedComment.parentType === "topic") {
        revalidatePath(`/topics/${deletedComment.parentId}`);
      } else {
        revalidatePath(`/threads/${deletedComment.parentId}`);
      }
    }

    return { data: deletedComment };
  } catch (error) {
    console.error(`Failed to delete comment ${id}:`, error);
    return { error: "Failed to delete comment" };
  }
}

/**
 * Restore a soft-deleted comment
 */
export async function restoreComment(id: string) {
  try {
    const [restoredComment] = await db
      .update(comments)
      .set({
        isDeleted: false,
        updatedAt: new Date(),
      })
      .where(eq(comments.id, id))
      .returning();

    if (restoredComment) {
      if (restoredComment.parentType === "topic") {
        revalidatePath(`/topics/${restoredComment.parentId}`);
      } else {
        revalidatePath(`/threads/${restoredComment.parentId}`);
      }
    }

    return { data: restoredComment };
  } catch (error) {
    console.error(`Failed to restore comment ${id}:`, error);
    return { error: "Failed to restore comment" };
  }
}
