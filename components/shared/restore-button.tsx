"use client";

import React, { useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { restoreTopic } from "@/lib/actions/topics";
import { restoreThread } from "@/lib/actions/threads";
import { restoreComment } from "@/lib/actions/comments";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";

interface RestoreButtonProps {
  id: string;
  type: "topic" | "thread" | "comment";
  variant?: "outline" | "ghost" | "link" | "default";
  size?: "default" | "sm" | "lg" | "icon";
  onRestore?: () => void;
}

export function RestoreButton({
  id,
  type,
  variant = "outline",
  size = "sm",
  onRestore,
}: RestoreButtonProps) {
  const [isRestoring, setIsRestoring] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const handleRestore = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    setIsRestoring(true);
    try {
      let result;
      if (type === "topic") {
        result = await restoreTopic(id);
      } else if (type === "thread") {
        result = await restoreThread(id);
      } else if (type === "comment") {
        result = await restoreComment(id);
      }

      if (result?.data) {
        toast({
          title: "Restored",
          description: `The ${type} has been restored.`,
          variant: "success",
        });
        if (onRestore) {
          onRestore();
        } else {
          router.refresh();
        }
      } else {
        toast({
          title: "Error",
          description:
            typeof result?.error === "string"
              ? result.error
              : `Failed to restore ${type}`,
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
      setIsRestoring(false);
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleRestore}
      disabled={isRestoring}
      className="text-xs h-7 gap-1"
    >
      <RefreshCw className={`h-3 w-3 ${isRestoring ? "animate-spin" : ""}`} />
      {isRestoring ? "Restoring..." : "Restore"}
    </Button>
  );
}
