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

    const statusBreakdown = await db
      .select({ status: threads.status, value: count() })
      .from(threads)
      .where(eq(threads.isDeleted, false))
      .groupBy(threads.status);

    const priorityBreakdown = await db
      .select({ priority: threads.priority, value: count() })
      .from(threads)
      .where(eq(threads.isDeleted, false))
      .groupBy(threads.priority);

    const [commentCount] = await db
      .select({ value: count() })
      .from(comments)
      .where(eq(comments.isDeleted, false));

    return {
      data: {
        totalTopics: topicCount.value,
        totalThreads: threadCount.value,
        statusBreakdown: statusBreakdown.reduce(
          (acc, curr) => ({ ...acc, [curr.status]: curr.value }),
          {} as Record<string, number>,
        ),
        priorityBreakdown: priorityBreakdown.reduce(
          (acc, curr) => ({ ...acc, [curr.priority]: curr.value }),
          {} as Record<string, number>,
        ),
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
      .orderBy(desc(topics.updatedAt))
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
