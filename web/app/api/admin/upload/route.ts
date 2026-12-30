import { NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { isAdminSession } from "@/lib/admin-auth";
import { getMediaBucket } from "@/lib/cloudflare-bindings";

const MAX_BYTES = 100 * 1024 * 1024;
const ALLOWED = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".gif",
  ".webp",
  ".jfif",
  ".avif",
  ".svg",
  ".mp4",
  ".webm",
  ".mov",
  ".pdf",
]);

function safeName(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/-+/g, "-").slice(0, 80);
}

export async function POST(request: Request) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing file" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "File is larger than 100 MB" }, { status: 400 });
  }

  const ext = path.extname(file.name).toLowerCase();
  if (!ALLOWED.has(ext)) {
    return NextResponse.json({ error: "Unsupported file type" }, { status: 400 });
  }

  const stamp = Date.now();
  const filename = `${stamp}-${safeName(file.name) || `upload${ext}`}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  const bucket = await getMediaBucket();
  if (bucket) {
    await bucket.put(`uploads/${filename}`, buffer, {
      httpMetadata: { contentType: file.type || "application/octet-stream" },
    });
  } else {
    const dir = path.join(process.cwd(), "public", "uploads");
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, filename), buffer);
  }

  const src = `/uploads/${filename}`;
  const type = [".mp4", ".webm", ".mov"].includes(ext)
    ? "video"
    : ext === ".pdf"
      ? "file"
      : "image";

  return NextResponse.json({ src, type, title: file.name });
}
