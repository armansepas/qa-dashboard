import React from "react";
import { notFound } from "next/navigation";
import { getTopicById } from "@/lib/actions/topics";
import { getThreadsByTopic } from "@/lib/actions/threads";
import { ContentContainer } from "@/components/shared/content-container";
import { TopicDetailClient } from "./topic-detail-client";

interface TopicPageProps {
  params: Promise<{ id: string }>;
}

export default async function TopicPage({ params }: TopicPageProps) {
  const { id } = await params;
  const [{ data: topic }, { data: threads = [] }] = await Promise.all([
    getTopicById(id),
    getThreadsByTopic(id),
  ]);

  if (!topic) {
    notFound();
  }

  return (
    <ContentContainer>
      <TopicDetailClient initialTopic={topic} initialThreads={threads} />
    </ContentContainer>
  );
}
