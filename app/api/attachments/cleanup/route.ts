import { NextRequest, NextResponse } from "next/server";
import { cleanupResolvedAttachments } from "@/lib/actions/attachments";

export async function POST(req: NextRequest) {
  try {
    const result = await cleanupResolvedAttachments();

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ data: result.data });
  } catch (error) {
    console.error("Cleanup error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
