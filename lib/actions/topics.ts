"use server";

import { db } from "@/lib/db";
import { topics } from "@/db/schema";
import { createTopicSchema, updateTopicSchema } from "@/lib/validation";
import { eq, and, desc } from "drizzle-orm";
import { ulid } from "ulid";
import { revalidatePath } from "next/cache";

/**
 * Create a new topic
 */
export async function createTopic(input: any) {
  const validated = createTopicSchema.safeParse(input);
  if (!validated.success) {
    return { error: validated.error.format() };
  }

  const { title, description, createdBy } = validated.data;
  const id = ulid();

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
    return { data: newTopic };
  } catch (error) {
    console.error("Failed to create topic:", error);
    return { error: "Failed to create topic" };
  }
}

/**
 * Get all active topics
 */
export async function getTopics() {
  try {
    const allTopics = await db
      .select()
      .from(topics)
      .where(eq(topics.isDeleted, false))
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
export async function updateTopic(input: any) {
  const validated = updateTopicSchema.safeParse(input);
  if (!validated.success) {
    return { error: validated.error.format() };
  }

  const { id, ...data } = validated.data;

  try {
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

    revalidatePath(`/topics/${id}`);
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
