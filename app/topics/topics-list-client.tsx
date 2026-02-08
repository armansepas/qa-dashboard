"use client";

import React, { useState } from "react";
import { Plus, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TopicDialog } from "@/components/shared/topic-dialog";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

interface TopicsListClientProps {
  showDeleted: boolean;
}

export function TopicsListClient({ showDeleted }: TopicsListClientProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const toggleDeleted = () => {
    const params = new URLSearchParams(searchParams.toString());
    if (showDeleted) {
      params.delete("deleted");
    } else {
      params.set("deleted", "true");
    }
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={toggleDeleted}
        className={showDeleted ? "bg-muted" : ""}
      >
        {showDeleted ? (
          <>
            <EyeOff className="mr-2 h-4 w-4" />
            Hide Deleted
          </>
        ) : (
          <>
            <Eye className="mr-2 h-4 w-4" />
            Show Deleted
          </>
        )}
      </Button>
      <Button onClick={() => setOpen(true)} size="sm">
        <Plus className="mr-2 h-4 w-4" />
        New Topic
      </Button>
      <TopicDialog open={open} onOpenChange={setOpen} />
    </div>
  );
}
