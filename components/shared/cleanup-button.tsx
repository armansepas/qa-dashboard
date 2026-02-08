"use client";

import React, { useState } from "react";
import { Trash2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cleanupResolvedAttachments } from "@/lib/actions/attachments";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useRouter } from "next/navigation";

export function CleanupButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [isCleaning, setIsCleaning] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const handleCleanup = async () => {
    setIsCleaning(true);
    try {
      const result = await cleanupResolvedAttachments();
      if (result.data) {
        toast({
          title: "Cleanup successful",
          description: `${result.data.threadCount} threads processed, ${result.data.deletedCount} attachments removed.`,
          variant: "success",
        });
        router.refresh();
      } else {
        toast({
          title: "Cleanup failed",
          description:
            typeof result.error === "string"
              ? result.error
              : "Failed to run cleanup",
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
      setIsCleaning(false);
      setIsOpen(false);
    }
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(true)}
        className="text-destructive hover:text-destructive hover:bg-destructive/10"
      >
        <Trash2 className="mr-2 h-4 w-4" />
        Remove resolved issues
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-warning" />
              Confirm Bulk Cleanup
            </DialogTitle>
            <DialogDescription className="space-y-3 pt-2">
              <p>
                This action will perform the following for **all resolved
                threads**:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                <li>
                  Permanently delete all attached image files from the
                  filesystem
                </li>
                <li>Delete all attachment records from the database</li>
                <li>Mark those threads as deleted</li>
              </ul>
              <p className="font-semibold text-destructive">
                This action cannot be undone. Files will be permanently removed.
              </p>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={isCleaning}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleCleanup}
              disabled={isCleaning}
            >
              {isCleaning ? "Cleaning up..." : "Confirm Cleanup"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
