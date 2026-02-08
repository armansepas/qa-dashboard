import React, { Suspense } from "react";
import { searchAll } from "@/lib/actions/search";
import { PageHeader } from "@/components/shared/page-header";
import { ContentContainer } from "@/components/shared/content-container";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { format } from "date-fns";
import { FolderKanban, MessageSquare, FileText } from "lucide-react";

export const metadata = {
  title: "Search Results | QA Dashboard",
};

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q: query } = await searchParams;

  if (!query) {
    return (
      <ContentContainer>
        <PageHeader
          title="Search"
          description="Enter a query to search across topics, threads, and comments."
        />
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-muted-foreground">No search query provided.</p>
        </div>
      </ContentContainer>
    );
  }

  const results = await searchAll(query);

  return (
    <ContentContainer>
      <PageHeader
        title={`Search results for "${query}"`}
        description={
          results.data ? `Found ${results.data.length} matches` : "Searching..."
        }
      />

      <div className="grid gap-6">
        {results.error && (
          <div className="p-4 bg-destructive/10 text-destructive rounded-md">
            {results.error}
          </div>
        )}

        {results.data && results.data.length > 0 ? (
          <div className="flex flex-col gap-4">
            {results.data.map((result) => (
              <SearchResultCard
                key={`${result.type}-${result.id}`}
                result={result}
                query={query}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center border rounded-lg bg-muted/20">
            <p className="text-lg font-medium">No results found</p>
            <p className="text-muted-foreground">
              Try different keywords or check for typos.
            </p>
          </div>
        )}
      </div>
    </ContentContainer>
  );
}

function SearchResultCard({ result, query }: { result: any; query: string }) {
  const Icon =
    result.type === "topic"
      ? FolderKanban
      : result.type === "thread"
        ? FileText
        : MessageSquare;

  return (
    <Card className="hover:border-primary/50 transition-colors">
      <Link href={result.path}>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Icon className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-lg">
                <Highlight text={result.title} query={query} />
              </CardTitle>
            </div>
            <Badge variant="outline" className="capitalize">
              {result.type}
            </Badge>
          </div>
          {result.parentTitle && (
            <div className="text-xs text-muted-foreground mt-1">
              Part of: <span className="font-medium">{result.parentTitle}</span>
            </div>
          )}
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground line-clamp-3 mb-3">
            <Highlight text={result.content} query={query} />
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground/70">
            <span>By {result.createdBy}</span>
            <span>•</span>
            <span>
              {format(new Date(result.createdAt), "MMM d, yyyy HH:mm")}
            </span>
          </div>
        </CardContent>
      </Link>
    </Card>
  );
}

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query || !text) return <>{text}</>;

  const parts = text.split(new RegExp(`(${query})`, "gi"));
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === query.toLowerCase() ? (
          <mark
            key={i}
            className="bg-yellow-200 dark:bg-yellow-800 dark:text-yellow-100 rounded-sm px-0.5"
          >
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}
