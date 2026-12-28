import { readdir } from "node:fs/promises";
import path from "node:path";
import { isEmbed, isVideo } from "./media";
import { readPortfolio } from "./portfolio";
import type { PortfolioMedia } from "./portfolio-types";

export type MediaLibraryItem = {
  src: string;
  type: PortfolioMedia["type"];
  title: string;
  source: "project" | "upload" | "asset";
  usedBy: string[];
};

const MEDIA_EXT = new Set([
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

function mediaTypeFromSrc(src: string): PortfolioMedia["type"] {
  if (isVideo(src)) return "video";
  if (/\.pdf(\?|$)/i.test(src)) return "file";
  if (isEmbed(src)) return "embed";
  return "image";
}

function titleFromSrc(src: string) {
  try {
    const clean = decodeURIComponent(src.split("?")[0] ?? src);
    return clean.split("/").filter(Boolean).pop() || src;
  } catch {
    return src.split("/").filter(Boolean).pop() || src;
  }
}

function normalizeKey(src: string) {
  try {
    return decodeURIComponent(src.split("?")[0] ?? src).replace(/\\/g, "/").toLowerCase();
  } catch {
    return src.split("?")[0]?.replace(/\\/g, "/").toLowerCase() ?? src;
  }
}

function encodePublicPath(relativePath: string) {
  return `/${relativePath
    .split(/[/\\]/)
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join("/")}`;
}

async function walkPublicMedia(absDir: string, publicPrefix: string): Promise<string[]> {
  const found: string[] = [];
  let entries;
  try {
    entries = await readdir(absDir, { withFileTypes: true });
  } catch {
    return found;
  }

  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const abs = path.join(absDir, entry.name);
    const rel = `${publicPrefix}/${entry.name}`;
    if (entry.isDirectory()) {
      found.push(...(await walkPublicMedia(abs, rel)));
      continue;
    }
    if (!entry.isFile()) continue;
    if (!MEDIA_EXT.has(path.extname(entry.name).toLowerCase())) continue;
    found.push(encodePublicPath(rel));
  }
  return found;
}

export async function readMediaLibrary(): Promise<MediaLibraryItem[]> {
  const store = await readPortfolio();
  const items = new Map<string, MediaLibraryItem>();

  const upsert = (partial: Omit<MediaLibraryItem, "usedBy"> & { usedBy?: string[] }) => {
    const key = normalizeKey(partial.src);
    const current = items.get(key);
    if (!current) {
      items.set(key, {
        src: partial.src,
        type: partial.type,
        title: partial.title,
        source: partial.source,
        usedBy: [...(partial.usedBy ?? [])],
      });
      return;
    }
    for (const slug of partial.usedBy ?? []) {
      if (!current.usedBy.includes(slug)) current.usedBy.push(slug);
    }
    if (current.source === "asset" && partial.source !== "asset") current.source = partial.source;
    if (!current.title && partial.title) current.title = partial.title;
  };

  for (const project of store.projects) {
    for (const media of project.media) {
      upsert({
        src: media.src,
        type: media.type || mediaTypeFromSrc(media.src),
        title: media.title || titleFromSrc(media.src),
        source: media.src.startsWith("/uploads/") ? "upload" : "project",
        usedBy: [project.slug],
      });
    }
    if (project.cover) {
      upsert({
        src: project.cover,
        type: mediaTypeFromSrc(project.cover),
        title: titleFromSrc(project.cover),
        source: project.cover.startsWith("/uploads/") ? "upload" : "project",
        usedBy: [project.slug],
      });
    }
  }

  const publicRoot = path.join(process.cwd(), "public");
  const [uploads, assets] = await Promise.all([
    walkPublicMedia(path.join(publicRoot, "uploads"), "uploads"),
    walkPublicMedia(path.join(publicRoot, "assets"), "assets"),
  ]);

  for (const src of uploads) {
    upsert({
      src,
      type: mediaTypeFromSrc(src),
      title: titleFromSrc(src),
      source: "upload",
    });
  }
  for (const src of assets) {
    upsert({
      src,
      type: mediaTypeFromSrc(src),
      title: titleFromSrc(src),
      source: "asset",
    });
  }

  return [...items.values()].sort((a, b) => {
    if (a.source !== b.source) {
      const rank = { upload: 0, project: 1, asset: 2 };
      return rank[a.source] - rank[b.source];
    }
    return a.src.localeCompare(b.src);
  });
}
