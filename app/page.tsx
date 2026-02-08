import { PageHeader } from "@/components/shared/page-header";
import { ContentContainer } from "@/components/shared/content-container";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  FolderKanban,
  Library,
  MessageSquare,
  AlertCircle,
} from "lucide-react";

export default function Home() {
  const stats = [
    {
      label: "Total Topics",
      value: "0",
      icon: FolderKanban,
      color: "text-blue-500",
    },
    {
      label: "Total Threads",
      value: "0",
      icon: Library,
      color: "text-primary",
    },
    {
      label: "Open Threads",
      value: "0",
      icon: AlertCircle,
      color: "text-red-500",
    },
    {
      label: "Total Comments",
      value: "0",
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
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              No recent activity found.
            </p>
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Recent Topics</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              No topics created yet.
            </p>
          </CardContent>
        </Card>
      </div>
    </ContentContainer>
  );
}
