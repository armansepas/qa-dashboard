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
  ShieldAlert,
  Activity,
} from "lucide-react";
import { getDashboardStats, getRecentActivity } from "@/lib/actions/dashboard";
import Link from "next/link";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { TopicsListClient } from "@/app/topics/topics-list-client";
import { CleanupButton } from "@/components/shared/cleanup-button";

export default async function Home() {
  const [{ data: statsData }, { data: activityData }] = await Promise.all([
    getDashboardStats(),
    getRecentActivity(),
  ]);

  const statusMap: Record<string, { label: string; variant: any }> = {
    open: { label: "Open", variant: "info" },
    inProgress: { label: "In Progress", variant: "info" },
    resolved: { label: "Resolved", variant: "success" },
    wontfix: { label: "Won't Fix", variant: "error" },
    duplicate: { label: "Duplicate", variant: "secondary" },
    blocked: { label: "Blocked", variant: "warning" },
    devRejected: { label: "Dev Rejected", variant: "error" },
    prodRejected: { label: "Prod Rejected", variant: "error" },
  };

  const priorityMap: Record<string, { label: string; variant: any }> = {
    low: { label: "Low", variant: "info" },
    medium: { label: "Medium", variant: "info" },
    high: { label: "High", variant: "warning" },
    urgent: { label: "Urgent", variant: "error" },
  };

  const mainStats = [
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
      value: statsData?.statusBreakdown?.["open"] || 0,
      icon: AlertCircle,
      color: "text-red-500",
    },
    {
      label: "Urgent Issues",
      value: statsData?.priorityBreakdown?.["urgent"] || 0,
      icon: ShieldAlert,
      color: "text-red-600",
    },
  ];

  return (
    <ContentContainer>
      <PageHeader
        title="QA Dashboard"
        description="Overview of current topics and issue threads."
      >
        <div className="flex items-center gap-2">
          <CleanupButton />
          <TopicsListClient />
        </div>
      </PageHeader>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {mainStats.map((stat) => (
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

      <div className="grid gap-4 md:grid-cols-2 mt-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Status Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              {Object.entries(statusMap).map(([key, config]) => (
                <div
                  key={key}
                  className="flex items-center justify-between border-b pb-1"
                >
                  <Badge variant={config.variant}>{config.label}</Badge>
                  <span className="font-semibold">
                    {statsData?.statusBreakdown?.[key] || 0}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <ShieldAlert className="h-4 w-4" />
              Priority Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              {Object.entries(priorityMap).map(([key, config]) => (
                <div
                  key={key}
                  className="flex items-center justify-between border-b pb-1"
                >
                  <Badge variant={config.variant}>{config.label}</Badge>
                  <span className="font-semibold">
                    {statsData?.priorityBreakdown?.[key] || 0}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recently Active Threads</CardTitle>
          </CardHeader>
          <CardContent>
            {activityData?.recentThreads &&
            activityData.recentThreads.length > 0 ? (
              <div className="space-y-3">
                {activityData.recentThreads.map((thread) => (
                  <Link
                    key={thread.id}
                    href={`/topics/${thread.topicId}/threads/${thread.id}`}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors border group"
                  >
                    <div className="flex flex-col gap-1 overflow-hidden">
                      <span className="font-medium text-sm truncate group-hover:text-primary transition-colors">
                        {thread.title}
                      </span>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                        <span className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {thread.createdBy}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {format(new Date(thread.updatedAt), "HH:mm, MMM d")}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant={priorityMap[thread.priority].variant}>
                        {priorityMap[thread.priority].label}
                      </Badge>
                      <Badge variant={statusMap[thread.status].variant}>
                        {statusMap[thread.status].label}
                      </Badge>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground p-4 text-center">
                No active threads found.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recently Active Topics</CardTitle>
          </CardHeader>
          <CardContent>
            {activityData?.recentTopics &&
            activityData.recentTopics.length > 0 ? (
              <div className="space-y-3">
                {activityData.recentTopics.map((topic) => (
                  <Link
                    key={topic.id}
                    href={`/topics/${topic.id}`}
                    className="flex flex-col p-4 rounded-lg hover:bg-muted transition-colors border group"
                  >
                    <div className="flex justify-between items-start">
                      <span className="font-semibold group-hover:text-primary transition-colors">
                        {topic.title}
                      </span>
                      <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                        {format(new Date(topic.updatedAt), "MMM d, yyyy")}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-1 mt-1">
                      {topic.description}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground mt-3">
                      <span className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {topic.createdBy}
                      </span>
                      <span className="flex items-center gap-1 text-[10px] bg-secondary px-1.5 py-0.5 rounded">
                        Updated {format(new Date(topic.updatedAt), "HH:mm")}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground p-4 text-center">
                No topics created yet.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </ContentContainer>
  );
}
