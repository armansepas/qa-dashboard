"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCcw } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4 text-center p-6">
      <div className="p-4 rounded-full bg-destructive/10">
        <AlertCircle className="w-12 h-12 text-destructive" />
      </div>
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">
          Something went wrong!
        </h1>
        <p className="text-muted-foreground max-w-[500px]">
          An unexpected error occurred. We've been notified and are looking into
          it.
        </p>
      </div>
      <div className="flex gap-4">
        <Button variant="outline" onClick={() => window.location.reload()}>
          Reload page
        </Button>
        <Button onClick={() => reset()} className="gap-2">
          <RefreshCcw className="w-4 h-4" />
          Try again
        </Button>
      </div>
    </div>
  );
}
