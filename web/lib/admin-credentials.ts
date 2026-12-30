import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { readCmsText, writeCmsText } from "./cms-json";
import { getMediaBucket } from "./cloudflare-bindings";

export type StoredAdminCredentials = {
  username: string;
  salt: string;
  hash: string;
};

const FILE = path.join(process.cwd(), "data", "admin-credentials.json");
const BLOB_PATH = "admin-credentials.json";
const KEY_LEN = 64;

function safeEqual(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

function hashPassword(password: string, salt: string) {
  return scryptSync(password, salt, KEY_LEN).toString("hex");
}

export function createStoredCredentials(username: string, password: string): StoredAdminCredentials {
  const salt = randomBytes(16).toString("hex");
  return {
    username,
    salt,
    hash: hashPassword(password, salt),
  };
}

function verifyStored(credentials: StoredAdminCredentials, username: string, password: string) {
  if (!safeEqual(credentials.username, username)) return false;
  const actual = Buffer.from(hashPassword(password, credentials.salt), "hex");
  const expected = Buffer.from(credentials.hash, "hex");
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}

function envCredentials() {
  const username = process.env.ADMIN_USERNAME ?? "";
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (!username || !password) return null;
  return { username, password };
}

function parseStored(raw: string): StoredAdminCredentials | null {
  try {
    const data = JSON.parse(raw) as Partial<StoredAdminCredentials>;
    if (!data.username || !data.salt || !data.hash) return null;
    return { username: data.username, salt: data.salt, hash: data.hash };
  } catch {
    return null;
  }
}

async function readLocalCredentials() {
  try {
    const raw = await readCmsText(FILE);
    return raw ? parseStored(raw) : null;
  } catch {
    return null;
  }
}

async function readBlobCredentials() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null;
  try {
    const { get } = await import("@vercel/blob");
    const blob = await get(BLOB_PATH, {
      access: "private",
      token: process.env.BLOB_READ_WRITE_TOKEN,
      useCache: false,
    });
    if (!blob || blob.statusCode !== 200 || !blob.stream) return null;
    const raw = await new Response(blob.stream).text();
    return parseStored(raw);
  } catch {
    return null;
  }
}

async function readStoredCredentials() {
  if (await getMediaBucket()) return readLocalCredentials();
  return process.env.VERCEL ? readBlobCredentials() : readLocalCredentials();
}

export async function readAdminUsername() {
  const stored = await readStoredCredentials();
  if (stored?.username) return stored.username;
  return envCredentials()?.username ?? "";
}

export async function verifyAdminCredentials(username: string, password: string) {
  const stored = await readStoredCredentials();
  if (stored) return verifyStored(stored, username, password);

  const env = envCredentials();
  if (!env) return false;
  return safeEqual(env.username, username) && safeEqual(env.password, password);
}

async function writeLocalCredentials(credentials: StoredAdminCredentials) {
  await writeCmsText(FILE, `${JSON.stringify(credentials, null, 2)}\n`);
}

async function writeBlobCredentials(credentials: StoredAdminCredentials) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error("Live credential storage is not configured.");
  }
  const { put } = await import("@vercel/blob");
  await put(BLOB_PATH, `${JSON.stringify(credentials)}\n`, {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    token: process.env.BLOB_READ_WRITE_TOKEN,
  });
}

async function updateLocalEnv(username: string, password: string) {
  const envPath = path.join(process.cwd(), ".env.local");
  let current = "";
  try {
    current = await readFile(envPath, "utf8");
  } catch {
    current = "";
  }

  const lines = current ? current.split(/\r?\n/) : [];
  const rewritten = lines
    .filter((line) => !/^ADMIN_USERNAME=/.test(line) && !/^ADMIN_PASSWORD=/.test(line))
    .concat([
      `ADMIN_USERNAME=${JSON.stringify(username)}`,
      `ADMIN_PASSWORD=${JSON.stringify(password)}`,
    ]);

  const body = rewritten.join("\n").replace(/\n*$/, "\n");
  await writeFile(envPath, body, "utf8");
}

export async function saveAdminCredentials(username: string, password: string) {
  const stored = createStoredCredentials(username, password);
  if (await getMediaBucket()) {
    await writeLocalCredentials(stored);
    return;
  }
  if (process.env.VERCEL) {
    await writeBlobCredentials(stored);
    return;
  }
  await writeLocalCredentials(stored);
  await updateLocalEnv(username, password);
}
