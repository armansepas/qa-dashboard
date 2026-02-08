"use client";

import React, { useState, useEffect, useCallback } from "react";
import { format } from "date-fns";
import {
  User,
  Clock,
  Edit3,
  Trash2,
  MessageSquare,
  Send,
  X,
  Check,
} from "lucide-react";
import { Comment } from "@/db/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MarkdownRenderer } from "@/components/shared/markdown-renderer";
import { MarkdownEditor } from "@/components/shared/markdown-editor";
import {
  getComments,
  createComment,
  updateComment,
  deleteComment,
} from "@/lib/actions/comments";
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

import { RestoreButton } from "@/components/shared/restore-button";
import { Eye, EyeOff } from "lucide-react";

interface CommentsProps {
  parentType: "topic" | "thread";
  parentId: string;
}

export function Comments({ parentType, parentId }: CommentsProps) {
  const { userName } = useIdentity();
  const { toast } = useToast();
  const [commentsList, setCommentsList] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newCommentContent, setNewCommentContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDeleted, setShowDeleted] = useState(false);

  // States for editing
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // States for deleting
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchComments = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await getComments(parentType, parentId, showDeleted);
      if (result.data) {
        setCommentsList(result.data);
      }
    } catch (error) {
      console.error("Failed to fetch comments:", error);
    } finally {
      setIsLoading(false);
    }
  }, [parentType, parentId, showDeleted]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const handleCreateComment = async () => {
    if (!newCommentContent.trim()) return;

    setIsSubmitting(true);
    try {
      const result = await createComment({
        parentType,
        parentId,
        content: newCommentContent,
        createdBy: userName || "Anonymous",
      });

      if (result.data) {
        setNewCommentContent("");
        setCommentsList((prev) => [...prev, result.data as Comment]);
        toast({
          title: "Comment posted",
          description: "Your comment has been added.",
          variant: "success",
        });
      } else {
        toast({
          title: "Error",
          description:
            typeof result.error === "string"
              ? result.error
              : "Failed to create comment",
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
      setIsSubmitting(false);
    }
  };

  const handleUpdateComment = async (id: string) => {
    if (!editContent.trim()) return;

    setIsSavingEdit(true);
    try {
      const result = await updateComment({
        id,
        content: editContent,
      });

      if (result.data) {
        setCommentsList((prev) =>
          prev.map((c) => (c.id === id ? (result.data as Comment) : c)),
        );
        setEditingCommentId(null);
        setEditContent("");
        toast({
          title: "Comment updated",
          description: "Your changes have been saved.",
          variant: "success",
        });
      } else {
        toast({
          title: "Error",
          description:
            typeof result.error === "string"
              ? result.error
              : "Failed to update comment",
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
      setIsSavingEdit(false);
    }
  };

  const handleDeleteComment = async () => {
    if (!deletingCommentId) return;

    setIsDeleting(true);
    try {
      const result = await deleteComment(deletingCommentId);
      if (result.data) {
        await fetchComments();
        setDeletingCommentId(null);
        toast({
          title: "Comment deleted",
          description: "The comment has been removed.",
        });
      } else {
        toast({
          title: "Error",
          description:
            typeof result.error === "string"
              ? result.error
              : "Failed to delete comment",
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
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b pb-2">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5" />
          <h2 className="text-xl font-semibold">Comments</h2>
          <span className="bg-muted text-muted-foreground px-2 py-0.5 rounded-full text-xs font-bold">
            {commentsList.length}
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowDeleted(!showDeleted)}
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

      <div className="space-y-4">
        {isLoading ? (
          <div className="py-8 text-center text-muted-foreground italic">
            Loading comments...
          </div>
        ) : commentsList.length === 0 ? (
          <div className="py-8 text-center text-muted-foreground italic bg-muted/20 rounded-lg border border-dashed text-sm">
            No comments yet. Be the first to say something!
          </div>
        ) : (
          <div className="space-y-4">
            {commentsList.map((comment) => {
              const isSystem = comment.createdBy === "System";
              const isEditing = editingCommentId === comment.id;

              return (
                <Card
                  key={comment.id}
                  className={cn(
                    "transition-all",
                    isSystem
                      ? "bg-muted/30 border-dashed shadow-none"
                      : "bg-card",
                    comment.isDeleted &&
                      "opacity-60 grayscale-[0.5] border-dashed",
                  )}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div
                          className={cn(
                            "h-6 w-6 rounded-full flex items-center justify-center",
                            isSystem ? "bg-slate-200" : "bg-primary/10",
                          )}
                        >
                          <User
                            className={cn(
                              "h-3 w-3",
                              isSystem ? "text-slate-500" : "text-primary",
                            )}
                          />
                        </div>
                        <span
                          className={cn(
                            "text-xs font-bold tracking-tight",
                            isSystem
                              ? "text-muted-foreground italic"
                              : "text-foreground",
                            comment.isDeleted &&
                              "line-through text-muted-foreground",
                          )}
                        >
                          {comment.createdBy}
                        </span>
                        <span className="text-[10px] text-muted-foreground uppercase tracking-widest flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {format(new Date(comment.createdAt), "MMM d, HH:mm")}
                        </span>
                        {comment.isDeleted && (
                          <RestoreButton
                            id={comment.id}
                            type="comment"
                            variant="link"
                            size="sm"
                            onRestore={fetchComments}
                          />
                        )}
                      </div>

                      {!isSystem &&
                        !isEditing &&
                        !comment.isDeleted &&
                        comment.createdBy === userName && (
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              onClick={() => {
                                setEditingCommentId(comment.id);
                                setEditContent(comment.content);
                              }}
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10"
                              onClick={() => setDeletingCommentId(comment.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        )}
                    </div>

                    {isEditing ? (
                      <div className="space-y-3">
                        <MarkdownEditor
                          value={editContent}
                          onChange={setEditContent}
                          parentType="comment"
                          parentId={parentId}
                          className="min-h-[100px]"
                        />
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setEditingCommentId(null)}
                            disabled={isSavingEdit}
                          >
                            <X className="mr-2 h-3.5 w-3.5" />
                            Cancel
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleUpdateComment(comment.id)}
                            disabled={isSavingEdit}
                          >
                            {isSavingEdit ? (
                              "Saving..."
                            ) : (
                              <>
                                <Check className="mr-2 h-3.5 w-3.5" />
                                Save
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div
                        className={cn(
                          "prose prose-sm max-w-none text-foreground",
                          isSystem
                            ? "italic text-muted-foreground text-[13px]"
                            : "",
                        )}
                      >
                        <MarkdownRenderer content={comment.content} />
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* New Comment Input */}
      <div className="space-y-4 pt-6 mt-8 border-t">
        <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
          Post a comment
        </h3>
        <div className="space-y-4">
          <MarkdownEditor
            value={newCommentContent}
            onChange={setNewCommentContent}
            parentType="comment"
            parentId={parentId}
            placeholder="What's on your mind? Markdown and images are supported."
          />
          <div className="flex justify-end">
            <Button
              onClick={handleCreateComment}
              disabled={isSubmitting || !newCommentContent.trim()}
            >
              <Send className="mr-2 h-4 w-4" />
              {isSubmitting ? "Posting..." : "Post Comment"}
            </Button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={!!deletingCommentId}
        onOpenChange={(open) => !open && setDeletingCommentId(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Comment</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this comment? It will be removed
              from the view.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeletingCommentId(null)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteComment}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete Comment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
