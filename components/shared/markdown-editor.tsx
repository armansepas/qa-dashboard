"use client";

import React, { useState, useRef, useCallback } from "react";
import TextareaAutosize from "react-textarea-autosize";
import {
  Bold,
  Italic,
  List,
  Link,
  Image as ImageIcon,
  Eye,
  Edit3,
  Heading1,
  Heading2,
  Upload,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { MarkdownRenderer } from "./markdown-renderer";
import { cn } from "@/lib/utils";
import { useIdentity } from "@/hooks/use-identity";
import { useToast } from "@/hooks/use-toast";
import { getAttachments, deleteAttachment } from "@/lib/actions/attachments";
import { Trash2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  parentType: "topic" | "thread" | "comment";
  parentId: string;
  className?: string;
}

export function MarkdownEditor({
  value,
  onChange,
  placeholder = "Write something...",
  parentType,
  parentId,
  className,
}: MarkdownEditorProps) {
  const [isPreview, setIsPreview] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [attachments, setAttachments] = useState<any[]>([]);
  const [isDeletingAttachment, setIsDeletingAttachment] = useState<
    string | null
  >(null);
  const [attachmentToDelete, setAttachmentToDelete] = useState<{
    id: string;
    path: string;
  } | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { userName } = useIdentity();
  const { toast } = useToast();

  const fetchAttachments = useCallback(async () => {
    try {
      const result = await getAttachments(parentType, parentId);
      if (result.data) {
        setAttachments(result.data);
      }
    } catch (error) {
      console.error("Failed to fetch attachments", error);
    }
  }, [parentType, parentId]);

  React.useEffect(() => {
    fetchAttachments();
  }, [fetchAttachments]);

  const insertText = (before: string, after: string = "") => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentText = textarea.value;
    const selectedText = currentText.substring(start, end);

    const newText =
      currentText.substring(0, start) +
      before +
      selectedText +
      after +
      currentText.substring(end);

    onChange(newText);

    // Reset focus and selection
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + before.length,
        start + before.length + selectedText.length,
      );
    }, 0);
  };

  const handleUpload = async (files: FileList | File[]) => {
    if (files.length === 0 || isUploading) return;

    setIsUploading(true);
    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append("files", file));
    formData.append("parentType", parentType);
    formData.append("parentId", parentId);
    formData.append("uploadedBy", userName || "Anonymous");

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();
      if (result.data) {
        let insertString = "";
        result.data.forEach((item: any) => {
          if (item.url) {
            insertString += `\n![${item.filename}](${item.url})\n`;
          }
        });

        // Insert at cursor position if possible, or at end
        const textarea = textareaRef.current;
        if (textarea) {
          const start = textarea.selectionStart;
          const currentText = textarea.value;
          const newText =
            currentText.substring(0, start) +
            insertString +
            currentText.substring(start);
          onChange(newText);
        } else {
          onChange(value + insertString);
        }

        // Refresh attachment list
        fetchAttachments();
      }
    } catch (error) {
      console.error("Upload failed", error);
      toast({
        title: "Upload failed",
        description: "Failed to upload image. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const onPaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    const files: File[] = [];
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf("image") !== -1) {
        const file = items[i].getAsFile();
        if (file) files.push(file);
      }
    }
    if (files.length > 0) {
      e.preventDefault();
      handleUpload(files);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files).filter((f) =>
      f.type.startsWith("image/"),
    );
    if (files.length > 0) {
      handleUpload(files);
    }
  };

  const handleConfirmDeleteAttachment = async () => {
    if (!attachmentToDelete) return;

    const { id, path: attachmentPath } = attachmentToDelete;
    setIsDeletingAttachment(id);
    try {
      const result = await deleteAttachment(id);
      if (result.success) {
        // Update markdown content locally too for instant feedback
        const escapedPath = attachmentPath.replace(
          /[-\/\\^$*+?.()|[\]{}]/g,
          "\\$&",
        );
        const imageMarkdownRegex = new RegExp(
          `!\\[.*?\\]\\(${escapedPath}\\)`,
          "g",
        );
        const newValue = value.replace(imageMarkdownRegex, "");
        onChange(newValue);

        // Refresh list
        fetchAttachments();
        toast({
          title: "Image deleted",
          description: "The image has been removed.",
        });
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to delete attachment",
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
      setIsDeletingAttachment(null);
      setAttachmentToDelete(null);
    }
  };

  return (
    <div
      className={cn(
        "flex flex-col border rounded-md overflow-hidden bg-background",
        className,
      )}
    >
      {/* Toolbar */}
      <div className="flex items-center justify-between border-b bg-muted/30 p-1 px-2">
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => insertText("**", "**")}
            title="Bold"
            disabled={isPreview}
          >
            <Bold className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => insertText("_", "_")}
            title="Italic"
            disabled={isPreview}
          >
            <Italic className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => insertText("# ")}
            title="Heading 1"
            disabled={isPreview}
          >
            <Heading1 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => insertText("## ")}
            title="Heading 2"
            disabled={isPreview}
          >
            <Heading2 className="h-4 w-4" />
          </Button>
          <div className="w-[1px] h-4 bg-muted mx-1" />
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => insertText("- ")}
            title="List"
            disabled={isPreview}
          >
            <List className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => insertText("[", "](url)")}
            title="Link"
            disabled={isPreview}
          >
            <Link className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => fileInputRef.current?.click()}
            title="Upload Image"
            disabled={isPreview || isUploading}
          >
            {isUploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ImageIcon className="h-4 w-4" />
            )}
          </Button>
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            multiple
            onChange={(e) => e.target.files && handleUpload(e.target.files)}
          />
        </div>

        <div className="flex items-center">
          <Button
            variant="ghost"
            size="sm"
            className="h-8"
            onClick={() => setIsPreview(!isPreview)}
          >
            {isPreview ? (
              <>
                <Edit3 className="mr-2 h-4 w-4" />
                Edit
              </>
            ) : (
              <>
                <Eye className="mr-2 h-4 w-4" />
                Preview
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Input Area */}
      <div
        className="relative min-h-[150px] flex flex-col"
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
      >
        {isPreview ? (
          <div className="p-4 overflow-y-auto">
            {value ? (
              <MarkdownRenderer content={value} />
            ) : (
              <p className="text-muted-foreground italic text-sm">
                Nothing to preview
              </p>
            )}
          </div>
        ) : (
          <TextareaAutosize
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onPaste={onPaste}
            placeholder={placeholder}
            minRows={6}
            className="w-full resize-none bg-transparent p-4 text-sm focus:outline-none"
            disabled={isUploading}
          />
        )}

        {isUploading && (
          <div className="absolute inset-0 bg-background/50 flex items-center justify-center backdrop-blur-[1px]">
            <div className="flex flex-col items-center gap-2 bg-background p-4 rounded-lg shadow-sm border">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <span className="text-sm font-medium">Uploading images...</span>
            </div>
          </div>
        )}
      </div>

      {/* Attachment List */}
      {!isPreview && attachments.length > 0 && (
        <div className="border-t bg-muted/5 p-2 flex flex-wrap gap-2">
          {attachments.map((file) => (
            <div
              key={file.id}
              className="relative group w-20 h-20 border rounded overflow-hidden bg-background"
            >
              <img
                src={file.path}
                alt={file.filename}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() =>
                  setAttachmentToDelete({ id: file.id, path: file.path })
                }
                disabled={isDeletingAttachment === file.id}
                className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                {isDeletingAttachment === file.id ? (
                  <Loader2 className="h-5 w-5 animate-spin text-white" />
                ) : (
                  <Trash2 className="h-5 w-5 text-white" />
                )}
              </button>
              <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-[8px] text-white px-1 truncate">
                {file.filename}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Footer Info */}
      {!isPreview && !isUploading && (
        <div className="border-t bg-muted/10 px-4 py-2 flex justify-between items-center text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">
          <span>Markdown supported</span>
          <span>Paste or drop images to upload</span>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={!!attachmentToDelete}
        onOpenChange={(open) => !open && setAttachmentToDelete(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Attachment</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this image? It will also be
              removed from the text if referenced.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setAttachmentToDelete(null)}
              disabled={!!isDeletingAttachment}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDeleteAttachment}
              disabled={!!isDeletingAttachment}
            >
              {isDeletingAttachment ? "Deleting..." : "Delete Image"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
