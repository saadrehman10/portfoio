import { NextResponse } from "next/server";
import { isAdminSession } from "@/lib/admin-auth";
import { readMediaLibrary } from "@/lib/media-library";

export async function GET() {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ items: await readMediaLibrary() });
}
