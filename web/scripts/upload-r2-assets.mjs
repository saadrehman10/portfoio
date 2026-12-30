import { readdir, stat } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../..", import.meta.url));
const assetsRoot = path.join(root, "Assets");
const bucket = "itsaad-portfolio";

const TYPES = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".jfif": "image/jpeg",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
  ".pdf": "application/pdf",
};

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else if (entry.isFile()) files.push(full);
  }
  return files;
}

function putObject(key, filePath, contentType) {
  const wranglerBin = path.join(root, "web", "node_modules", "wrangler", "bin", "wrangler.js");
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    const result = spawnSync(
      process.execPath,
      [
        wranglerBin,
        "r2",
        "object",
        "put",
        `${bucket}/${key}`,
        "--file",
        filePath,
        "--content-type",
        contentType,
        "--storage-class",
        "Standard",
        "--remote",
      ],
      { cwd: path.join(root, "web"), stdio: "inherit", shell: false },
    );
    if (result.status === 0) return;
    console.warn(`Retry ${attempt}/4 for ${key}`);
  }
  throw new Error(`Upload failed for ${key}`);
}

const files = await walk(assetsRoot);
const resumeAfter = process.env.R2_RESUME_AFTER ?? "";
let uploaded = 0;
let skipping = Boolean(resumeAfter);
for (const filePath of files) {
  const relative = path.relative(assetsRoot, filePath).split(path.sep).join("/");
  const key = `assets/${relative}`;
  if (skipping) {
    if (key === resumeAfter) skipping = false;
    else continue;
  }
  const ext = path.extname(filePath).toLowerCase();
  const info = await stat(filePath);
  console.log(`Uploading ${key} (${(info.size / (1024 * 1024)).toFixed(1)} MB)`);
  putObject(key, filePath, TYPES[ext] ?? "application/octet-stream");
  uploaded += 1;
}

console.log(`Uploaded ${uploaded} asset files to ${bucket}.`);
