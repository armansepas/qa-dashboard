"use server";

import { db } from "@/lib/db";
import { topics, threads, comments } from "@/db/schema";
import { eq, and, desc, count } from "drizzle-orm";

export async function getDashboardStats() {
  try {
    const [topicCount] = await db
      .select({ value: count() })
      .from(topics)
      .where(eq(topics.isDeleted, false));

    const [threadCount] = await db
      .select({ value: count() })
      .from(threads)
      .where(eq(threads.isDeleted, false));

    const [openThreadCount] = await db
      .select({ value: count() })
      .from(threads)
      .where(and(eq(threads.isDeleted, false), eq(threads.status, "open")));

    const [commentCount] = await db
      .select({ value: count() })
      .from(comments)
      .where(eq(comments.isDeleted, false));

    return {
      data: {
        totalTopics: topicCount.value,
        totalThreads: threadCount.value,
        openThreads: openThreadCount.value,
        totalComments: commentCount.value,
      },
    };
  } catch (error) {
    console.error("Failed to fetch dashboard stats:", error);
    return { error: "Failed to fetch stats" };
  }
}

export async function getRecentActivity() {
  try {
    const recentThreads = await db
      .select()
      .from(threads)
      .where(eq(threads.isDeleted, false))
      .orderBy(desc(threads.updatedAt))
      .limit(5);

    const recentTopics = await db
      .select()
      .from(topics)
      .where(eq(topics.isDeleted, false))
      .orderBy(desc(topics.createdAt))
      .limit(5);

    return {
      data: {
        recentThreads,
        recentTopics,
      },
    };
  } catch (error) {
    console.error("Failed to fetch recent activity:", error);
    return { error: "Failed to fetch activity" };
  }
}
