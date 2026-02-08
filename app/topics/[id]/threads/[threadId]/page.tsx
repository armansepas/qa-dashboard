import React from "react";
import { notFound } from "next/navigation";
import { getTopicById } from "@/lib/actions/topics";
import { getThreadById } from "@/lib/actions/threads";
import { ContentContainer } from "@/components/shared/content-container";
import { ThreadDetailClient } from "./thread-detail-client";

interface ThreadPageProps {
  params: Promise<{ id: string; threadId: string }>;
}

export default async function ThreadPage({ params }: ThreadPageProps) {
  const { id: topicId, threadId } = await params;

  const [{ data: topic }, { data: thread }] = await Promise.all([
    getTopicById(topicId),
    getThreadById(threadId),
  ]);

  if (!topic || !thread || thread.topicId !== topicId) {
    notFound();
  }

  return (
    <ContentContainer>
      <ThreadDetailClient topic={topic} initialThread={thread} />
    </ContentContainer>
  );
}
