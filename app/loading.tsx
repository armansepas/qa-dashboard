import { ContentContainer } from "@/components/shared/content-container";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <ContentContainer>
      <div className="flex flex-col gap-6 w-full animate-in fade-in duration-500">
        <header className="flex flex-col gap-2">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-4 w-96" />
        </header>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>

        <div className="grid gap-4 md:grid-cols-2 mt-4">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    </ContentContainer>
  );
}
