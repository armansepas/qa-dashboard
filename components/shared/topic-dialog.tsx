"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ulid } from "ulid";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MarkdownEditor } from "@/components/shared/markdown-editor";
import { createTopic } from "@/lib/actions/topics";
import { useIdentity } from "@/hooks/use-identity";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

interface TopicDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TopicDialog({ open, onOpenChange }: TopicDialogProps) {
  const router = useRouter();
  const { userName } = useIdentity();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tempId, setTempId] = useState("");

  // Generate a temp ID for the topic to link attachments correctly
  useEffect(() => {
    if (open) {
      setTempId(ulid());
      setTitle("");
      setDescription("");
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !userName) return;

    setIsSubmitting(true);
    try {
      const result = await createTopic({
        id: tempId,
        title,
        description,
        createdBy: userName,
      });

      if (result.data) {
        onOpenChange(false);
        toast({
          title: "Topic created",
          description: `"${result.data.title}" has been created successfully.`,
          variant: "success",
        });
        router.push(`/topics/${result.data.id}`);
      } else {
        toast({
          title: "Error",
          description:
            typeof result.error === "string"
              ? result.error
              : "Failed to create topic",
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create New Topic</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <label htmlFor="title" className="text-sm font-medium">
              Title
            </label>
            <Input
              id="title"
              placeholder="Topic title (e.g. Navigation Issues)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              disabled={isSubmitting}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Description</label>
            <MarkdownEditor
              value={description}
              onChange={setDescription}
              placeholder="What is this topic about?"
              parentType="topic"
              parentId={tempId}
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !title || !description}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Topic"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
