import { PageHeader } from "@/components/shared/page-header";
import { ContentContainer } from "@/components/shared/content-container";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  FolderKanban,
  Library,
  MessageSquare,
  AlertCircle,
  Clock,
  User,
} from "lucide-react";
import { getDashboardStats, getRecentActivity } from "@/lib/actions/dashboard";
import Link from "next/link";
import { format } from "date-fns";

export default async function Home() {
  const [{ data: statsData }, { data: activityData }] = await Promise.all([
    getDashboardStats(),
    getRecentActivity(),
  ]);

  const stats = [
    {
      label: "Total Topics",
      value: statsData?.totalTopics || 0,
      icon: FolderKanban,
      color: "text-blue-500",
    },
    {
      label: "Total Threads",
      value: statsData?.totalThreads || 0,
      icon: Library,
      color: "text-primary",
    },
    {
      label: "Open Threads",
      value: statsData?.openThreads || 0,
      icon: AlertCircle,
      color: "text-red-500",
    },
    {
      label: "Total Comments",
      value: statsData?.totalComments || 0,
      icon: MessageSquare,
      color: "text-success",
    },
  ];

  return (
    <ContentContainer>
      <PageHeader
        title="Dashboard"
        description="Welcome to the QA Dashboard. Here is an overview of current activities."
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.label}
              </CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Recent Threads</CardTitle>
          </CardHeader>
          <CardContent>
            {activityData?.recentThreads &&
            activityData.recentThreads.length > 0 ? (
              <div className="space-y-4">
                {activityData.recentThreads.map((thread) => (
                  <Link
                    key={thread.id}
                    href={`/topics/${thread.topicId}/threads/${thread.id}`}
                    className="flex items-center justify-between p-2 rounded hover:bg-muted transition-colors border"
                  >
                    <div className="flex flex-col">
                      <span className="font-medium text-sm">
                        {thread.title}
                      </span>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                        <span className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {thread.createdBy}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {format(new Date(thread.updatedAt), "MMM d")}
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] bg-secondary px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                      {thread.status}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No recent activity found.
              </p>
            )}
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Recent Topics</CardTitle>
          </CardHeader>
          <CardContent>
            {activityData?.recentTopics &&
            activityData.recentTopics.length > 0 ? (
              <div className="space-y-4">
                {activityData.recentTopics.map((topic) => (
                  <Link
                    key={topic.id}
                    href={`/topics/${topic.id}`}
                    className="flex flex-col p-3 rounded hover:bg-muted transition-colors border group"
                  >
                    <span className="font-medium group-hover:text-primary transition-colors">
                      {topic.title}
                    </span>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground mt-2">
                      <span className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {topic.createdBy}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {format(new Date(topic.createdAt), "MMM d, yyyy")}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No topics created yet.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </ContentContainer>
  );
}
