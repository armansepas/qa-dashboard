"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  Edit3,
  Trash2,
  Plus,
  Clock,
  User,
  ChevronLeft,
  Check,
  X,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";
import { Topic, Thread } from "@/db/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { MarkdownRenderer } from "@/components/shared/markdown-renderer";
import { MarkdownEditor } from "@/components/shared/markdown-editor";
import { updateTopic, deleteTopic } from "@/lib/actions/topics";
import { useIdentity } from "@/hooks/use-identity";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ThreadDialog } from "@/components/shared/thread-dialog";
import { Comments } from "@/components/shared/comments";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RestoreButton } from "@/components/shared/restore-button";
import { useSearchParams, usePathname } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

interface TopicDetailClientProps {
  initialTopic: Topic;
  initialThreads: Thread[];
}

export function TopicDetailClient({
  initialTopic,
  initialThreads,
}: TopicDetailClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const showDeleted = searchParams.get("deleted") === "true";

  const { userName } = useIdentity();
  const { toast } = useToast();
  const [topic, setTopic] = useState(initialTopic);
  const [threads, setThreads] = useState(initialThreads);

  React.useEffect(() => {
    setThreads(initialThreads);
  }, [initialThreads]);

  const toggleDeleted = () => {
    const params = new URLSearchParams(searchParams.toString());
    if (showDeleted) {
      params.delete("deleted");
    } else {
      params.set("deleted", "true");
    }
    router.push(`${pathname}?${params.toString()}`);
  };

  // Filter/Sort state
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "priority">(
    "newest",
  );

  // Title editing state
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitle, setEditTitle] = useState(topic.title);

  // Description editing state
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [editDescription, setEditDescription] = useState(topic.description);

  // Delete dialog state
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [isSaving, setIsSaving] = useState(false);

  const filteredThreads = threads
    .filter((t) => (statusFilter === "all" ? true : t.status === statusFilter))
    .filter((t) =>
      priorityFilter === "all" ? true : t.priority === priorityFilter,
    )
    .sort((a, b) => {
      if (sortBy === "newest")
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      if (sortBy === "oldest")
        return (
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
      if (sortBy === "priority") {
        const priorityMap = { urgent: 4, high: 3, medium: 2, low: 1 };
        return (
          priorityMap[b.priority as keyof typeof priorityMap] -
          priorityMap[a.priority as keyof typeof priorityMap]
        );
      }
      return 0;
    });

  const handleSaveTitle = async () => {
    if (!editTitle.trim() || editTitle === topic.title) {
      setIsEditingTitle(false);
      setEditTitle(topic.title);
      return;
    }

    setIsSaving(true);
    try {
      const result = await updateTopic({
        id: topic.id,
        title: editTitle.trim(),
        updatedBy: userName || "Anonymous",
      });
      if (result.data) {
        setTopic(result.data as Topic);
        setIsEditingTitle(false);
        toast({
          title: "Title updated",
          description: "Topic title has been updated successfully.",
          variant: "success",
        });
      } else {
        toast({
          title: "Error",
          description:
            typeof result.error === "string"
              ? result.error
              : "Failed to update title",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveDescription = async () => {
    if (editDescription === topic.description) {
      setIsEditingDescription(false);
      return;
    }

    setIsSaving(true);
    try {
      const result = await updateTopic({
        id: topic.id,
        description: editDescription,
        updatedBy: userName || "Anonymous",
      });
      if (result.data) {
        setTopic(result.data as Topic);
        setIsEditingDescription(false);
        toast({
          title: "Description updated",
          description: "Topic description has been updated successfully.",
          variant: "success",
        });
      } else {
        toast({
          title: "Error",
          description:
            typeof result.error === "string"
              ? result.error
              : "Failed to update description",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const result = await deleteTopic(topic.id);
      if (result.data) {
        toast({
          title: "Topic deleted",
          description: `"${topic.title}" has been moved to trash.`,
        });
        router.push("/topics");
      } else {
        toast({
          title: "Error",
          description:
            typeof result.error === "string"
              ? result.error
              : "Failed to delete topic",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
      setIsDeleteDialogOpen(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Navigation & Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-6">
        <div className="flex flex-col gap-1">
          <Link
            href="/topics"
            className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1 mb-2 transition-colors uppercase tracking-wider font-semibold"
          >
            <ChevronLeft className="h-3 w-3" />
            Back to Topics
          </Link>

          <div className="flex items-center gap-2 group">
            {isEditingTitle ? (
              <div className="flex items-center gap-2 w-full max-w-xl">
                <Input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="text-3xl font-bold h-12"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSaveTitle();
                    if (e.key === "Escape") {
                      setIsEditingTitle(false);
                      setEditTitle(topic.title);
                    }
                  }}
                />
                <Button
                  size="icon"
                  onClick={handleSaveTitle}
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <span className="animate-spin text-lg">...</span>
                  ) : (
                    <Check className="h-4 w-4" />
                  )}
                </Button>
                <Button
                  size="icon"
                  variant="outline"
                  onClick={() => {
                    setIsEditingTitle(false);
                    setEditTitle(topic.title);
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <>
                <h1 className="text-3xl font-bold tracking-tight">
                  {topic.title}
                </h1>
                <Button
                  variant="ghost"
                  size="icon"
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => setIsEditingTitle(true)}
                >
                  <Edit3 className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>

          <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <User className="h-3 w-3" />
              <span>{topic.createdBy}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>
                Created {format(new Date(topic.createdAt), "MMM d, yyyy")}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="destructive"
            onClick={() => setIsDeleteDialogOpen(true)}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete Topic
          </Button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left Column: Description & Threads */}
        <div className="lg:col-span-2 space-y-8">
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Description</h2>
              {!isEditingDescription && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditingDescription(true)}
                >
                  <Edit3 className="mr-2 h-4 w-4" />
                  Edit Description
                </Button>
              )}
            </div>

            <div
              className={cn(
                "p-6 border rounded-lg bg-card shadow-sm",
                !isEditingDescription &&
                  "hover:border-primary transition-colors cursor-pointer",
              )}
              onClick={() =>
                !isEditingDescription && setIsEditingDescription(true)
              }
            >
              {isEditingDescription ? (
                <div className="space-y-4" onClick={(e) => e.stopPropagation()}>
                  <MarkdownEditor
                    value={editDescription}
                    onChange={setEditDescription}
                    parentType="topic"
                    parentId={topic.id}
                  />
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setIsEditingDescription(false);
                        setEditDescription(topic.description);
                      }}
                    >
                      Cancel
                    </Button>
                    <Button onClick={handleSaveDescription} disabled={isSaving}>
                      {isSaving ? "Saving..." : "Save Changes"}
                    </Button>
                  </div>
                </div>
              ) : (
                <MarkdownRenderer content={topic.description} />
              )}
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-semibold">Threads</h2>
                <span className="bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full text-xs font-bold">
                  {threads.length}
                </span>
              </div>
              <ThreadDialog topicId={topic.id} />
            </div>

            <div className="flex flex-wrap items-center gap-4 bg-muted/30 p-4 rounded-lg border">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Status:
                </span>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[130px] h-8 text-xs">
                    <SelectValue placeholder="All" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="inProgress">In Progress</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="blocked">Blocked</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Priority:
                </span>
                <Select
                  value={priorityFilter}
                  onValueChange={setPriorityFilter}
                >
                  <SelectTrigger className="w-[110px] h-8 text-xs">
                    <SelectValue placeholder="All" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={toggleDeleted}
                  className={cn("h-8 text-xs", showDeleted && "bg-muted")}
                >
                  {showDeleted ? (
                    <>
                      <EyeOff className="mr-1 h-3.5 w-3.5" />
                      Hide Deleted
                    </>
                  ) : (
                    <>
                      <Eye className="mr-1 h-3.5 w-3.5" />
                      Show Deleted
                    </>
                  )}
                </Button>
              </div>

              <div className="flex items-center gap-2 flex-1 justify-end">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Sort:
                </span>
                <Select value={sortBy} onValueChange={(v: any) => setSortBy(v)}>
                  <SelectTrigger className="w-[110px] h-8 text-xs">
                    <SelectValue placeholder="Newest" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest</SelectItem>
                    <SelectItem value="oldest">Oldest</SelectItem>
                    <SelectItem value="priority">Priority</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {filteredThreads.length === 0 ? (
              <Card className="border-dashed flex flex-col items-center justify-center py-12 bg-muted/20">
                <AlertCircle className="h-10 w-10 text-muted-foreground mb-3" />
                <p className="text-muted-foreground">
                  {threads.length === 0
                    ? "No threads found in this topic."
                    : "No threads match your filters."}
                </p>
                {threads.length === 0 && (
                  <ThreadDialog
                    topicId={topic.id}
                    trigger={
                      <Button variant="link">Create the first thread</Button>
                    }
                  />
                )}
              </Card>
            ) : (
              <div className="grid gap-3">
                {filteredThreads.map((thread) => (
                  <Link
                    key={thread.id}
                    href={`/topics/${topic.id}/threads/${thread.id}`}
                  >
                    <Card
                      className={cn(
                        "hover:border-primary transition-colors cursor-pointer",
                        thread.isDeleted &&
                          "opacity-60 grayscale-[0.5] border-dashed",
                      )}
                    >
                      <CardHeader className="py-3 px-6">
                        <div className="flex items-center justify-between">
                          <CardTitle
                            className={cn(
                              "text-base line-clamp-1 flex items-center gap-2",
                              thread.isDeleted &&
                                "line-through text-muted-foreground",
                            )}
                          >
                            {thread.title}
                            {thread.isDeleted && (
                              <div onClick={(e) => e.preventDefault()}>
                                <RestoreButton id={thread.id} type="thread" />
                              </div>
                            )}
                          </CardTitle>
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                "px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider",
                                thread.priority === "urgent"
                                  ? "bg-red-100 text-red-700"
                                  : thread.priority === "high"
                                    ? "bg-orange-100 text-orange-700"
                                    : thread.priority === "medium"
                                      ? "bg-blue-100 text-blue-700"
                                      : "bg-slate-100 text-slate-700",
                                thread.isDeleted &&
                                  "bg-muted text-muted-foreground",
                              )}
                            >
                              {thread.priority}
                            </span>
                            <span
                              className={cn(
                                "px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider",
                                thread.status === "resolved"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-slate-100 text-slate-700",
                                thread.isDeleted &&
                                  "bg-muted text-muted-foreground",
                              )}
                            >
                              {thread.status}
                            </span>
                          </div>
                        </div>
                      </CardHeader>
                      <CardFooter className="py-2 px-6 flex items-center justify-between text-[10px] text-muted-foreground uppercase tracking-widest font-semibold border-t bg-muted/5">
                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {thread.createdBy}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {format(new Date(thread.createdAt), "MMM d")}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 lowercase">
                          Last updated{" "}
                          {format(new Date(thread.updatedAt), "MMM d, HH:mm")}
                        </div>
                      </CardFooter>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className="pt-8 border-t">
            <Comments parentType="topic" parentId={topic.id} />
          </section>
        </div>

        {/* Right Column: Sidebar info/Activity */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Topic Stats
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Total Threads</span>
                <span className="font-bold">{threads.length}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Active Threads</span>
                <span className="font-bold text-primary">
                  {
                    threads.filter(
                      (t) => t.status === "open" || t.status === "inProgress",
                    ).length
                  }
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Resolved</span>
                <span className="font-bold text-success">
                  {threads.filter((t) => t.status === "resolved").length}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Are you absolutely sure?</DialogTitle>
            <DialogDescription>
              This will soft-delete the topic. It will no longer be visible in
              the topics list, but the data will remain in the database.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete Topic"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
