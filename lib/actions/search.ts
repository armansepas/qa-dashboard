"use server";

import { db } from "@/lib/db";
import { topics, threads, comments } from "@/db/schema";
import { eq, and, like, or, desc } from "drizzle-orm";

export type SearchResult = {
  id: string;
  type: "topic" | "thread" | "comment";
  title: string;
  content: string;
  parentId?: string; // For threads and comments
  parentTitle?: string; // For threads (topic title) and comments (thread/topic title)
  path: string;
  createdAt: Date;
  createdBy: string;
};

export async function searchAll(query: string) {
  if (!query || query.trim().length < 2) {
    return { data: [] };
  }

  const searchTerm = `%${query}%`;

  try {
    // 1. Search Topics
    const matchingTopics = await db
      .select()
      .from(topics)
      .where(
        and(
          eq(topics.isDeleted, false),
          or(
            like(topics.title, searchTerm),
            like(topics.description, searchTerm),
          ),
        ),
      )
      .limit(20);

    // 2. Search Threads
    const matchingThreads = await db
      .select({
        thread: threads,
        topicTitle: topics.title,
      })
      .from(threads)
      .innerJoin(topics, eq(threads.topicId, topics.id))
      .where(
        and(
          eq(threads.isDeleted, false),
          or(
            like(threads.title, searchTerm),
            like(threads.description, searchTerm),
          ),
        ),
      )
      .limit(20);

    // 3. Search Comments
    // Note: We'll need to join with topics/threads to get context
    const matchingComments = await db
      .select()
      .from(comments)
      .where(
        and(eq(comments.isDeleted, false), like(comments.content, searchTerm)),
      )
      .limit(20);

    // For comments, we need to fetch parent info to provide context
    // This is a bit more complex due to polymorphic parent (Topic or Thread)
    // We'll fetch them and then map them to the SearchResult type.

    const results: SearchResult[] = [
      ...matchingTopics.map((t) => ({
        id: t.id,
        type: "topic" as const,
        title: t.title,
        content: t.description,
        path: `/topics/${t.id}`,
        createdAt: t.createdAt,
        createdBy: t.createdBy,
      })),
      ...matchingThreads.map(({ thread, topicTitle }) => ({
        id: thread.id,
        type: "thread" as const,
        title: thread.title,
        content: thread.description,
        parentId: thread.topicId,
        parentTitle: topicTitle,
        path: `/topics/${thread.topicId}/threads/${thread.id}`,
        createdAt: thread.createdAt,
        createdBy: thread.createdBy,
      })),
    ];

    // Handle comments context
    for (const comment of matchingComments) {
      let path = "";
      let parentTitle = "";

      if (comment.parentType === "topic") {
        const [topic] = await db
          .select({ title: topics.title })
          .from(topics)
          .where(eq(topics.id, comment.parentId))
          .limit(1);
        if (topic) {
          path = `/topics/${comment.parentId}`;
          parentTitle = topic.title;
        }
      } else {
        const [threadInfo] = await db
          .select({
            threadTitle: threads.title,
            topicId: threads.topicId,
          })
          .from(threads)
          .where(eq(threads.id, comment.parentId))
          .limit(1);
        if (threadInfo) {
          path = `/topics/${threadInfo.topicId}/threads/${comment.parentId}`;
          parentTitle = threadInfo.threadTitle;
        }
      }

      results.push({
        id: comment.id,
        type: "comment" as const,
        title: `Comment in ${parentTitle || comment.parentType}`,
        content: comment.content,
        parentId: comment.parentId,
        parentTitle: parentTitle,
        path: path || "#",
        createdAt: comment.createdAt,
        createdBy: comment.createdBy,
      });
    }

    // Sort all results by createdAt desc
    results.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    return { data: results };
  } catch (error) {
    console.error("Search failed:", error);
    return { error: "Search failed" };
  }
}
