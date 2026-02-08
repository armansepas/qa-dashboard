import React from "react";
import Link from "next/link";
import { format } from "date-fns";
import { MessageSquare, Clock, User } from "lucide-react";
import { getTopics } from "@/lib/actions/topics";
import { PageHeader } from "@/components/shared/page-header";
import { ContentContainer } from "@/components/shared/content-container";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { TopicsListClient } from "./topics-list-client";
import { Topic } from "@/db/schema";
import { RestoreButton } from "@/components/shared/restore-button";
import { cn } from "@/lib/utils";

interface TopicWithCount extends Topic {
  threadCount: number;
}

interface TopicsPageProps {
  searchParams: Promise<{ deleted?: string }>;
}

export default async function TopicsPage({ searchParams }: TopicsPageProps) {
  const { deleted } = await searchParams;
  const showDeleted = deleted === "true";
  const { data: topics = [] } = await getTopics(showDeleted);

  return (
    <ContentContainer>
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <PageHeader
            title="Topics"
            description="Browse and manage high-level categories for issues and discussions."
          />
          <TopicsListClient showDeleted={showDeleted} />
        </div>

        {topics.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 border rounded-lg bg-muted/20 border-dashed">
            <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">No topics found</h3>
            <p className="text-muted-foreground mb-6">
              Create your first topic to get started.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {topics.map((topic: TopicWithCount) => (
              <Link key={topic.id} href={`/topics/${topic.id}`}>
                <Card
                  className={cn(
                    "h-full hover:border-primary transition-colors cursor-pointer group flex flex-col",
                    topic.isDeleted &&
                      "opacity-60 grayscale-[0.5] border-dashed",
                  )}
                >
                  <CardHeader>
                    <CardTitle
                      className={cn(
                        "group-hover:text-primary transition-colors line-clamp-1 flex items-center justify-between gap-2",
                        topic.isDeleted && "line-through text-muted-foreground",
                      )}
                    >
                      {topic.title}
                      {topic.isDeleted && (
                        <div onClick={(e) => e.preventDefault()}>
                          <RestoreButton id={topic.id} type="topic" />
                        </div>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-3 min-h-[4.5rem]">
                      {topic.description.replace(/[#*`]/g, "")}
                    </p>
                  </CardContent>
                  <CardFooter className="flex flex-col items-start gap-3 pt-0 text-xs text-muted-foreground border-t mt-auto py-3 px-6">
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        <span>{topic.createdBy}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        <span>
                          {format(new Date(topic.createdAt), "MMM d, yyyy")}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 font-medium text-primary">
                      <MessageSquare className="h-3 w-3" />
                      <span>
                        {topic.threadCount}{" "}
                        {topic.threadCount === 1 ? "thread" : "threads"}
                      </span>
                    </div>
                  </CardFooter>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </ContentContainer>
  );
}
