export type R2ObjectBody = {
  body: ReadableStream | null;
  size: number;
  httpEtag?: string;
  range?: { offset?: number; length?: number; suffix?: number };
  writeHttpMetadata(headers: Headers): void;
  text(): Promise<string>;
  arrayBuffer(): Promise<ArrayBuffer>;
};

export type MediaBucket = {
  get(
    key: string,
    options?: { range?: Headers },
  ): Promise<R2ObjectBody | null>;
  put(
    key: string,
    value: string | ArrayBuffer | Uint8Array,
    options?: { httpMetadata?: { contentType?: string } },
  ): Promise<unknown>;
  delete(key: string): Promise<void>;
  head(key: string): Promise<{ size: number; writeHttpMetadata(headers: Headers): void } | null>;
};

export async function getMediaBucket(): Promise<MediaBucket | null> {
  if (process.env.NEXT_PHASE === "phase-production-build") return null;

  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const { env } = await getCloudflareContext({ async: true });
    const bucket = (env as { MEDIA_BUCKET?: MediaBucket }).MEDIA_BUCKET;
    return bucket ?? null;
  } catch {
    return null;
  }
}
