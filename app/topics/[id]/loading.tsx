import { ContentContainer } from "@/components/shared/content-container";
import { Skeleton } from "@/components/ui/skeleton";

export default function TopicDetailLoading() {
  return (
    <ContentContainer>
      <div className="flex flex-col gap-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Skeleton className="h-10 w-64" />
            <div className="flex gap-2">
              <Skeleton className="h-9 w-20" />
              <Skeleton className="h-9 w-20" />
            </div>
          </div>
          <Skeleton className="h-32 w-full" />
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between border-b pb-4">
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-9 w-32" />
          </div>
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </div>
      </div>
    </ContentContainer>
  );
}
