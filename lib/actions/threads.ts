"use server";

import { db } from "@/lib/db";
import { threads, comments, topics } from "@/db/schema";
import { createThreadSchema, updateThreadSchema } from "@/lib/validation";
import { eq, and, desc } from "drizzle-orm";
import { ulid } from "ulid";
import { revalidatePath } from "next/cache";

/**
 * Create a new thread
 */
export async function createThread(input: any) {
  const validated = createThreadSchema.safeParse(input);
  if (!validated.success) {
    return { error: validated.error.format() };
  }

  const {
    id: providedId,
    topicId,
    title,
    description,
    priority,
    createdBy,
  } = validated.data;
  const id = providedId || ulid();

  try {
    const [newThread] = await db
      .insert(threads)
      .values({
        id,
        topicId,
        title,
        description,
        priority,
        createdBy,
        status: "open",
      })
      .returning();

    // Update parent topic's updatedAt
    await db
      .update(topics)
      .set({ updatedAt: new Date() })
      .where(eq(topics.id, topicId));

    revalidatePath(`/topics/${topicId}`);
    revalidatePath("/");
    return { data: newThread };
  } catch (error) {
    console.error("Failed to create thread:", error);
    return { error: "Failed to create thread" };
  }
}

/**
 * Get threads by topic ID
 */
export async function getThreadsByTopic(
  topicId: string,
  includeDeleted = false,
) {
  try {
    const list = await db
      .select()
      .from(threads)
      .where(
        includeDeleted
          ? eq(threads.topicId, topicId)
          : and(eq(threads.topicId, topicId), eq(threads.isDeleted, false)),
      )
      .orderBy(desc(threads.createdAt));

    return { data: list };
  } catch (error) {
    console.error(`Failed to get threads for topic ${topicId}:`, error);
    return { error: "Failed to fetch threads" };
  }
}

/**
 * Get a single thread by ID
 */
export async function getThreadById(id: string) {
  try {
    const [thread] = await db
      .select()
      .from(threads)
      .where(and(eq(threads.id, id), eq(threads.isDeleted, false)))
      .limit(1);

    if (!thread) {
      return { error: "Thread not found" };
    }

    return { data: thread };
  } catch (error) {
    console.error(`Failed to get thread ${id}:`, error);
    return { error: "Failed to fetch thread" };
  }
}

/**
 * Update a thread and create system comments for changes
 */
export async function updateThread(input: any) {
  const validated = updateThreadSchema.safeParse(input);
  if (!validated.success) {
    return { error: validated.error.format() };
  }

  const { id, updatedBy, ...updates } = validated.data;

  try {
    // 1. Get current state for comparison
    const [currentThread] = await db
      .select()
      .from(threads)
      .where(eq(threads.id, id))
      .limit(1);

    if (!currentThread) {
      return { error: "Thread not found" };
    }

    // 2. Perform update
    const [updatedThread] = await db
      .update(threads)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(threads.id, id))
      .returning();

    // 3. Detect changes and create system comments
    const systemComments = [];

    if (updates.status && updates.status !== currentThread.status) {
      systemComments.push(
        `${updatedBy} changed status to **${updates.status}**`,
      );
    }
    if (updates.priority && updates.priority !== currentThread.priority) {
      systemComments.push(
        `${updatedBy} raised priority to **${updates.priority}**`,
      );
    }
    if (
      updates.description &&
      updates.description !== currentThread.description
    ) {
      systemComments.push(`${updatedBy} updated the description`);
    }
    if (updates.title && updates.title !== currentThread.title) {
      systemComments.push(`${updatedBy} changed title to **${updates.title}**`);
    }

    if (systemComments.length > 0) {
      await Promise.all(
        systemComments.map((msg) =>
          db.insert(comments).values({
            id: ulid(),
            parentType: "thread",
            parentId: id,
            content: msg,
            createdBy: "System",
          }),
        ),
      );
    }

    revalidatePath(`/topics/${currentThread.topicId}/threads/${id}`);
    revalidatePath(`/topics/${currentThread.topicId}`);
    return { data: updatedThread };
  } catch (error) {
    console.error(`Failed to update thread ${id}:`, error);
    return { error: "Failed to update thread" };
  }
}

/**
 * Soft-delete a thread
 */
export async function deleteThread(id: string) {
  try {
    const [deletedThread] = await db
      .update(threads)
      .set({
        isDeleted: true,
        updatedAt: new Date(),
      })
      .where(eq(threads.id, id))
      .returning();

    if (deletedThread) {
      revalidatePath(`/topics/${deletedThread.topicId}`);
    }
    return { data: deletedThread };
  } catch (error) {
    console.error(`Failed to delete thread ${id}:`, error);
    return { error: "Failed to delete thread" };
  }
}

/**
 * Restore a soft-deleted thread
 */
export async function restoreThread(id: string) {
  try {
    const [restoredThread] = await db
      .update(threads)
      .set({
        isDeleted: false,
        updatedAt: new Date(),
      })
      .where(eq(threads.id, id))
      .returning();

    if (restoredThread) {
      revalidatePath(`/topics/${restoredThread.topicId}`);
      revalidatePath(`/topics/${restoredThread.topicId}/threads/${id}`);
    }
    revalidatePath("/");
    return { data: restoredThread };
  } catch (error) {
    console.error(`Failed to restore thread ${id}:`, error);
    return { error: "Failed to restore thread" };
  }
}
