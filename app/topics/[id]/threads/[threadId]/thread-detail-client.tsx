"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  Edit3,
  Trash2,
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
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { MarkdownRenderer } from "@/components/shared/markdown-renderer";
import { MarkdownEditor } from "@/components/shared/markdown-editor";
import { updateThread, deleteThread } from "@/lib/actions/threads";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Comments } from "@/components/shared/comments";

interface ThreadDetailClientProps {
  topic: Topic;
  initialThread: Thread;
}

export function ThreadDetailClient({
  topic,
  initialThread,
}: ThreadDetailClientProps) {
  const router = useRouter();
  const { userName } = useIdentity();
  const { toast } = useToast();
  const [thread, setThread] = useState(initialThread);

  // Title editing state
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitle, setEditTitle] = useState(thread.title);

  // Description editing state
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [editDescription, setEditDescription] = useState(thread.description);

  // Delete dialog state
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [isSaving, setIsSaving] = useState(false);

  const handleSaveTitle = async () => {
    if (!editTitle.trim() || editTitle === thread.title) {
      setIsEditingTitle(false);
      setEditTitle(thread.title);
      return;
    }

    setIsSaving(true);
    try {
      const result = await updateThread({
        id: thread.id,
        title: editTitle.trim(),
        updatedBy: userName || "Anonymous",
      });
      if (result.data) {
        setThread(result.data as Thread);
        setIsEditingTitle(false);
        toast({
          title: "Title updated",
          description: "Thread title has been updated successfully.",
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
    if (editDescription === thread.description) {
      setIsEditingDescription(false);
      return;
    }

    setIsSaving(true);
    try {
      const result = await updateThread({
        id: thread.id,
        description: editDescription,
        updatedBy: userName || "Anonymous",
      });
      if (result.data) {
        setThread(result.data as Thread);
        setIsEditingDescription(false);
        toast({
          title: "Description updated",
          description: "Thread description has been updated successfully.",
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

  const handleStatusChange = async (status: string) => {
    if (status === thread.status) return;

    setIsSaving(true);
    try {
      const result = await updateThread({
        id: thread.id,
        status,
        updatedBy: userName || "Anonymous",
      });
      if (result.data) {
        setThread(result.data as Thread);
        toast({
          title: "Status updated",
          description: `Status changed to ${status}.`,
          variant: "success",
        });
      } else {
        toast({
          title: "Error",
          description:
            typeof result.error === "string"
              ? result.error
              : "Failed to update status",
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

  const handlePriorityChange = async (priority: string) => {
    if (priority === thread.priority) return;

    setIsSaving(true);
    try {
      const result = await updateThread({
        id: thread.id,
        priority,
        updatedBy: userName || "Anonymous",
      });
      if (result.data) {
        setThread(result.data as Thread);
        toast({
          title: "Priority updated",
          description: `Priority raised to ${priority}.`,
          variant: "success",
        });
      } else {
        toast({
          title: "Error",
          description:
            typeof result.error === "string"
              ? result.error
              : "Failed to update priority",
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
      const result = await deleteThread(thread.id);
      if (result.data) {
        toast({
          title: "Thread deleted",
          description: `"${thread.title}" has been moved to trash.`,
        });
        router.push(`/topics/${topic.id}`);
      } else {
        toast({
          title: "Error",
          description:
            typeof result.error === "string"
              ? result.error
              : "Failed to delete thread",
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

  const getPriorityColor = (p: string) => {
    switch (p) {
      case "urgent":
        return "bg-red-100 text-red-700 border-red-200";
      case "high":
        return "bg-orange-100 text-orange-700 border-orange-200";
      case "medium":
        return "bg-blue-100 text-blue-700 border-blue-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  const getStatusColor = (s: string) => {
    switch (s) {
      case "resolved":
        return "bg-green-100 text-green-700 border-green-200";
      case "inProgress":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "blocked":
      case "devRejected":
      case "prodRejected":
        return "bg-red-100 text-red-700 border-red-200";
      case "wontfix":
      case "duplicate":
        return "bg-slate-100 text-slate-700 border-slate-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="space-y-8">
      {/* Navigation & Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-6">
        <div className="flex flex-col gap-1 w-full max-w-4xl">
          <nav className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-2">
            <Link href="/" className="hover:text-primary transition-colors">
              Dashboard
            </Link>
            <span className="text-muted-foreground/50">/</span>
            <Link
              href={`/topics/${topic.id}`}
              className="hover:text-primary transition-colors truncate max-w-[200px]"
            >
              {topic.title}
            </Link>
            <span className="text-muted-foreground/50">/</span>
            <span className="text-primary truncate max-w-[300px]">
              {thread.title}
            </span>
          </nav>

          <div className="flex items-center gap-2 group">
            {isEditingTitle ? (
              <div className="flex items-center gap-2 w-full">
                <Input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="text-3xl font-bold h-12"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSaveTitle();
                    if (e.key === "Escape") {
                      setIsEditingTitle(false);
                      setEditTitle(thread.title);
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
                    setEditTitle(thread.title);
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <>
                <h1 className="text-3xl font-bold tracking-tight">
                  {thread.title}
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

          <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <User className="h-3 w-3" />
              <span>{thread.createdBy}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>
                Created {format(new Date(thread.createdAt), "MMM d, yyyy")}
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
            Delete Thread
          </Button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-4">
        {/* Main Column: Content */}
        <div className="lg:col-span-3 space-y-8">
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
                    parentType="thread"
                    parentId={thread.id}
                  />
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setIsEditingDescription(false);
                        setEditDescription(thread.description);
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
                <MarkdownRenderer content={thread.description} />
              )}
            </div>
          </section>

          {/* Comments */}
          <section className="pt-8 border-t">
            <Comments parentType="thread" parentId={thread.id} />
          </section>
        </div>

        {/* Sidebar: Status & Priority */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3 border-b bg-muted/5">
              <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                Thread Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                  Status
                </label>
                <Select
                  value={thread.status}
                  onValueChange={handleStatusChange}
                  disabled={isSaving}
                >
                  <SelectTrigger
                    className={cn(
                      "font-semibold uppercase text-xs tracking-wider",
                      getStatusColor(thread.status),
                    )}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="inProgress">In Progress</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="wontfix">Won&apos;t Fix</SelectItem>
                    <SelectItem value="duplicate">Duplicate</SelectItem>
                    <SelectItem value="blocked">Blocked</SelectItem>
                    <SelectItem value="devRejected">Dev Rejected</SelectItem>
                    <SelectItem value="prodRejected">Prod Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                  Priority
                </label>
                <Select
                  value={thread.priority}
                  onValueChange={handlePriorityChange}
                  disabled={isSaving}
                >
                  <SelectTrigger
                    className={cn(
                      "font-semibold uppercase text-xs tracking-wider",
                      getPriorityColor(thread.priority),
                    )}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="pt-4 border-t space-y-4">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-muted-foreground font-semibold uppercase tracking-wider">
                    Topic
                  </span>
                  <Link
                    href={`/topics/${topic.id}`}
                    className="text-primary hover:underline font-bold"
                  >
                    {topic.title}
                  </Link>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-muted-foreground font-semibold uppercase tracking-wider">
                    Created
                  </span>
                  <span className="font-bold">
                    {format(new Date(thread.createdAt), "MMM d, yyyy")}
                  </span>
                </div>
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
              This will soft-delete the thread. It will no longer be visible in
              the threads list, but the data will remain in the database.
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
              {isDeleting ? "Deleting..." : "Delete Thread"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
