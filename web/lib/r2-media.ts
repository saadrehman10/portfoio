import { getMediaBucket } from "./cloudflare-bindings";

const TYPES: Record<string, string> = {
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

function contentTypeFor(key: string) {
  const ext = key.slice(key.lastIndexOf(".")).toLowerCase();
  return TYPES[ext] ?? "application/octet-stream";
}

function objectKey(prefix: string, parts: string[]) {
  const decoded = parts.map((part) => decodeURIComponent(part)).join("/");
  if (!decoded || decoded.includes("..")) return null;
  return `${prefix}/${decoded}`;
}

export async function serveR2Media(request: Request, prefix: string, parts: string[]) {
  const bucket = await getMediaBucket();
  const key = objectKey(prefix, parts);
  if (!bucket || !key) {
    return new Response("Not found", { status: 404 });
  }

  const range = request.headers.get("range") ? request.headers : undefined;
  const object = await bucket.get(key, range ? { range } : undefined);
  if (!object) return new Response("Not found", { status: 404 });

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  if (!headers.has("content-type")) headers.set("content-type", contentTypeFor(key));
  headers.set("accept-ranges", "bytes");
  headers.set("cache-control", "public, max-age=31536000, immutable");
  if (object.httpEtag) headers.set("etag", object.httpEtag);

  if (request.method === "HEAD") {
    headers.set("content-length", String(object.size));
    return new Response(null, { status: 200, headers });
  }

  const ranged = Boolean(range && object.range);
  if (ranged && object.range) {
    const offset = object.range.offset ?? 0;
    const length = object.range.length ?? object.size - offset;
    headers.set("content-range", `bytes ${offset}-${offset + length - 1}/${object.size}`);
    headers.set("content-length", String(length));
  } else {
    headers.set("content-length", String(object.size));
  }

  return new Response(object.body, {
    status: ranged ? 206 : 200,
    headers,
  });
}
