"use server";

import { db } from "@/lib/db";
import { topics, comments, threads, Topic } from "@/db/schema";
import { createTopicSchema, updateTopicSchema } from "@/lib/validation";
import { eq, and, desc, count } from "drizzle-orm";
import { ulid } from "ulid";
import { revalidatePath } from "next/cache";
import { z } from "zod";

/**
 * Create a new topic
 */
export async function createTopic(input: z.infer<typeof createTopicSchema>) {
  const validated = createTopicSchema.safeParse(input);
  if (!validated.success) {
    return { error: validated.error.format() };
  }

  const { id: providedId, title, description, createdBy } = validated.data;
  const id = providedId || ulid();

  try {
    const [newTopic] = await db
      .insert(topics)
      .values({
        id,
        title,
        description,
        createdBy,
      })
      .returning();

    revalidatePath("/");
    revalidatePath("/topics");
    return { data: newTopic };
  } catch (error) {
    console.error("Failed to create topic:", error);
    return { error: "Failed to create topic" };
  }
}

/**
 * Get all topics with thread counts
 */
export async function getTopics(includeDeleted = false) {
  try {
    const allTopics = await db
      .select({
        id: topics.id,
        title: topics.title,
        description: topics.description,
        createdBy: topics.createdBy,
        createdAt: topics.createdAt,
        updatedAt: topics.updatedAt,
        isDeleted: topics.isDeleted,
        threadCount: count(threads.id),
      })
      .from(topics)
      .leftJoin(
        threads,
        and(eq(topics.id, threads.topicId), eq(threads.isDeleted, false)),
      )
      .where(includeDeleted ? undefined : eq(topics.isDeleted, false))
      .groupBy(topics.id)
      .orderBy(desc(topics.createdAt));

    return { data: allTopics };
  } catch (error) {
    console.error("Failed to get topics:", error);
    return { error: "Failed to fetch topics" };
  }
}

/**
 * Get a single topic by ID
 */
export async function getTopicById(id: string) {
  try {
    const [topic] = await db
      .select()
      .from(topics)
      .where(and(eq(topics.id, id), eq(topics.isDeleted, false)))
      .limit(1);

    if (!topic) {
      return { error: "Topic not found" };
    }

    return { data: topic };
  } catch (error) {
    console.error(`Failed to get topic ${id}:`, error);
    return { error: "Failed to fetch topic" };
  }
}

/**
 * Update a topic
 */
export async function updateTopic(input: z.infer<typeof updateTopicSchema>) {
  const validated = updateTopicSchema.safeParse(input);
  if (!validated.success) {
    return { error: validated.error.format() };
  }

  const { id, updatedBy, ...data } = validated.data;

  try {
    // 1. Get current state for comparison
    const [currentTopic] = await db
      .select()
      .from(topics)
      .where(eq(topics.id, id))
      .limit(1);

    if (!currentTopic) {
      return { error: "Topic not found" };
    }

    // 2. Perform update
    const [updatedTopic] = await db
      .update(topics)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(topics.id, id))
      .returning();

    if (!updatedTopic) {
      return { error: "Topic not found or update failed" };
    }

    // 3. Detect changes and create system comments
    const systemComments = [];

    if (data.description && data.description !== currentTopic.description) {
      systemComments.push(`${updatedBy || "Someone"} updated the description`);
    }
    if (data.title && data.title !== currentTopic.title) {
      systemComments.push(
        `${updatedBy || "Someone"} changed title to **${data.title}**`,
      );
    }

    if (systemComments.length > 0) {
      await Promise.all(
        systemComments.map((msg) =>
          db.insert(comments).values({
            id: ulid(),
            parentType: "topic",
            parentId: id,
            content: msg,
            createdBy: "System",
          }),
        ),
      );
    }

    revalidatePath(`/topics/${id}`);
    revalidatePath("/topics");
    revalidatePath("/");
    return { data: updatedTopic };
  } catch (error) {
    console.error(`Failed to update topic ${id}:`, error);
    return { error: "Failed to update topic" };
  }
}

/**
 * Soft-delete a topic
 */
export async function deleteTopic(id: string) {
  try {
    const [deletedTopic] = await db
      .update(topics)
      .set({
        isDeleted: true,
        updatedAt: new Date(),
      })
      .where(eq(topics.id, id))
      .returning();

    revalidatePath("/");
    return { data: deletedTopic };
  } catch (error) {
    console.error(`Failed to delete topic ${id}:`, error);
    return { error: "Failed to delete topic" };
  }
}

/**
 * Restore a soft-deleted topic
 */
export async function restoreTopic(id: string) {
  try {
    const [restoredTopic] = await db
      .update(topics)
      .set({
        isDeleted: false,
        updatedAt: new Date(),
      })
      .where(eq(topics.id, id))
      .returning();

    revalidatePath("/");
    revalidatePath("/topics");
    revalidatePath(`/topics/${id}`);
    return { data: restoredTopic };
  } catch (error) {
    console.error(`Failed to restore topic ${id}:`, error);
    return { error: "Failed to restore topic" };
  }
}
