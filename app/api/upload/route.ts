import { NextRequest, NextResponse } from "next/server";
import { ulid } from "ulid";
import fs from "fs/promises";
import path from "path";
import { createAttachment } from "@/lib/actions/attachments";

// Base uploads directory
const UPLOADS_ROOT =
  process.env.UPLOADS_DIR || path.join(process.cwd(), "public", "uploads");

// Allowed mime types
const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/svg+xml",
];
// Max file size (5MB)
const MAX_FILE_SIZE = 5 * 1024 * 1024;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const files = formData.getAll("files") as File[];
    const parentType = formData.get("parentType") as
      | "topic"
      | "thread"
      | "comment";
    const parentId = formData.get("parentId") as string;
    const uploadedBy = formData.get("uploadedBy") as string;

    if (!files || files.length === 0) {
      return NextResponse.json({ error: "No files provided" }, { status: 400 });
    }

    if (!parentType || !parentId || !uploadedBy) {
      return NextResponse.json(
        { error: "Missing metadata (parentType, parentId, uploadedBy)" },
        { status: 400 },
      );
    }

    const results = [];

    // Ensure base directory exists
    try {
      await fs.access(UPLOADS_ROOT);
    } catch {
      await fs.mkdir(UPLOADS_ROOT, { recursive: true });
    }

    // Prepare year-month subfolder
    const now = new Date();
    const yearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const subfolderPath = path.join(UPLOADS_ROOT, yearMonth);

    try {
      await fs.access(subfolderPath);
    } catch {
      await fs.mkdir(subfolderPath, { recursive: true });
    }

    for (const file of files) {
      // Validation
      if (!ALLOWED_MIME_TYPES.includes(file.type)) {
        results.push({ filename: file.name, error: "Invalid file type" });
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        results.push({
          filename: file.name,
          error: "File too large (max 5MB)",
        });
        continue;
      }

      // Generate unique name
      const ext = path.extname(file.name) || ".bin";
      const filename = `${ulid()}${ext}`;
      const filePath = path.join(subfolderPath, filename);
      const publicPath = `/uploads/${yearMonth}/${filename}`;

      // Save to filesystem
      const buffer = Buffer.from(await file.arrayBuffer());
      await fs.writeFile(filePath, buffer);

      // Save to DB
      const dbResult = await createAttachment({
        parentType,
        parentId,
        filename: file.name,
        path: publicPath,
        mimeType: file.type,
        size: file.size,
        uploadedBy,
      });

      if (dbResult.error) {
        results.push({
          filename: file.name,
          error: "Failed to save to database",
        });
        // Optionally delete the file if DB fails
        await fs.unlink(filePath).catch(() => {});
      } else {
        results.push({
          filename: file.name,
          url: publicPath,
          id: dbResult.data?.id,
        });
      }
    }

    return NextResponse.json({ data: results });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Internal server error during upload" },
      { status: 500 },
    );
  }
}
