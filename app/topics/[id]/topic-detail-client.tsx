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
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface TopicDetailClientProps {
  initialTopic: Topic;
  initialThreads: Thread[];
}

export function TopicDetailClient({
  initialTopic,
  initialThreads,
}: TopicDetailClientProps) {
  const router = useRouter();
  const { userName } = useIdentity();
  const [topic, setTopic] = useState(initialTopic);
  const [threads] = useState(initialThreads);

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
      } else {
        alert(result.error || "Failed to update title");
      }
    } catch (error) {
      console.error(error);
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
      } else {
        alert(result.error || "Failed to update description");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const result = await deleteTopic(topic.id);
      if (result.data) {
        router.push("/topics");
      } else {
        alert(result.error || "Failed to delete topic");
      }
    } catch (error) {
      console.error(error);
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
              <Button asChild>
                <Link href={`/topics/${topic.id}/new-thread`}>
                  <Plus className="mr-2 h-4 w-4" />
                  New Thread
                </Link>
              </Button>
            </div>

            {threads.length === 0 ? (
              <Card className="border-dashed flex flex-col items-center justify-center py-12 bg-muted/20">
                <AlertCircle className="h-10 w-10 text-muted-foreground mb-3" />
                <p className="text-muted-foreground">
                  No threads found in this topic.
                </p>
                <Button variant="link" asChild>
                  <Link href={`/topics/${topic.id}/new-thread`}>
                    Create the first thread
                  </Link>
                </Button>
              </Card>
            ) : (
              <div className="grid gap-3">
                {threads.map((thread) => (
                  <Link key={thread.id} href={`/threads/${thread.id}`}>
                    <Card className="hover:border-primary transition-colors cursor-pointer">
                      <CardHeader className="py-3 px-6">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-base line-clamp-1">
                            {thread.title}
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
