import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { getMediaBucket } from "./cloudflare-bindings";

function cmsKey(localPath: string) {
  return `cms/${path.basename(localPath)}`;
}

export async function readCmsText(localPath: string): Promise<string | null> {
  const bucket = await getMediaBucket();
  if (bucket) {
    const object = await bucket.get(cmsKey(localPath));
    if (object) return object.text();
  }

  try {
    return await readFile(localPath, "utf8");
  } catch {
    return null;
  }
}

export async function writeCmsText(localPath: string, body: string) {
  const bucket = await getMediaBucket();
  if (bucket) {
    await bucket.put(cmsKey(localPath), body, {
      httpMetadata: { contentType: "application/json" },
    });
    return;
  }

  await mkdir(path.dirname(localPath), { recursive: true });
  await writeFile(localPath, body, "utf8");
}

export async function cmsTextExists(localPath: string) {
  const bucket = await getMediaBucket();
  if (bucket) {
    const object = await bucket.head(cmsKey(localPath));
    if (object) return true;
  }

  try {
    await readFile(localPath, "utf8");
    return true;
  } catch {
    return false;
  }
}

export async function deleteCmsText(localPath: string) {
  const bucket = await getMediaBucket();
  if (bucket) {
    await bucket.delete(cmsKey(localPath));
    return;
  }

  try {
    await unlink(localPath);
  } catch {
    /* ignore missing local files */
  }
}
