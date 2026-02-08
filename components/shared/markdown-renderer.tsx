"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import { cn } from "@/lib/utils";

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export function MarkdownRenderer({
  content,
  className,
}: MarkdownRendererProps) {
  return (
    <div
      className={cn(
        "prose prose-sm dark:prose-invert max-w-none break-words",
        className,
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw]}
        components={{
          img: ({ node, ...props }) => (
            <img
              {...props}
              className="rounded-md border max-h-[400px] w-auto object-contain my-2 cursor-zoom-in"
              loading="lazy"
              alt={props.alt || "Image"}
            />
          ),
          a: ({ node, ...props }) => (
            <a
              {...props}
              className="text-primary underline hover:no-underline"
              target="_blank"
              rel="noopener noreferrer"
            />
          ),
          pre: ({ node, ...props }) => (
            <pre
              {...props}
              className="bg-muted p-4 rounded-md overflow-x-auto text-xs my-2"
            />
          ),
          code: ({ node, ...props }) => (
            <code
              {...props}
              className="bg-muted px-1 py-0.5 rounded text-xs font-mono"
            />
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
