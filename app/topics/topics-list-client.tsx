"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TopicDialog } from "@/components/shared/topic-dialog";

export function TopicsListClient() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus className="mr-2 h-4 w-4" />
        New Topic
      </Button>
      <TopicDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
