import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

/**
 * Custom route to serve uploaded files from the /uploads volume.
 * This allows storing files outside the public directory.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  try {
    const { path: pathSegments } = await params;
    const relativePath = pathSegments.join("/");

    // In production, this should point to the /uploads volume
    // In dev, we can use public/uploads
    const UPLOADS_ROOT =
      process.env.UPLOADS_DIR || path.join(process.cwd(), "public", "uploads");
    const fullPath = path.join(UPLOADS_ROOT, relativePath);

    // Security: ensure the path is within UPLOADS_ROOT
    if (!fullPath.startsWith(UPLOADS_ROOT)) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    try {
      const fileBuffer = await fs.readFile(fullPath);

      // Determine content type based on extension
      const ext = path.extname(fullPath).toLowerCase();
      const contentTypes: Record<string, string> = {
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".png": "image/png",
        ".gif": "image/gif",
        ".webp": "image/webp",
        ".svg": "image/svg+xml",
      };

      const contentType = contentTypes[ext] || "application/octet-stream";

      return new NextResponse(fileBuffer, {
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    } catch (error) {
      return new NextResponse("Not Found", { status: 404 });
    }
  } catch (error) {
    console.error("Error serving upload:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
