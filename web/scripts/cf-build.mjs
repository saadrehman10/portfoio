import { spawnSync } from "node:child_process";
import { mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const appDir = path.join(root, "app");
const assetsDir = path.join(root, "public", "assets");
const MAX_BYTES = 25 * 1024 * 1024;
const INSTANT_EXPORT = /^export const instant = false;\r?\n/m;

function run(command, args, env = {}) {
  const result = spawnSync(command, args, {
    cwd: root,
    stdio: "inherit",
    shell: true,
    env: { ...process.env, ...env },
  });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed with code ${result.status ?? 1}`);
  }
}

async function dropOversized(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await dropOversized(full);
      continue;
    }
    const info = await stat(full);
    if (info.size > MAX_BYTES) {
      await rm(full, { force: true });
      console.warn(`Removed oversized Cloudflare asset: ${path.relative(assetsDir, full)}`);
    }
  }
}

async function collectAppFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await collectAppFiles(full)));
    else if (/\.(tsx|ts|jsx|js)$/.test(entry.name)) files.push(full);
  }
  return files;
}

async function stripInstantExports() {
  const originals = [];
  for (const file of await collectAppFiles(appDir)) {
    const source = await readFile(file, "utf8");
    if (!INSTANT_EXPORT.test(source)) continue;
    originals.push({ file, source });
    await writeFile(file, source.replace(INSTANT_EXPORT, ""));
  }
  return originals;
}

async function restoreInstantExports(originals) {
  for (const { file, source } of originals) {
    await writeFile(file, source);
  }
}

async function pullLiveCms() {
  const dataDir = path.join(root, "data");
  await mkdir(dataDir, { recursive: true });
  const files = [
    "portfolio.json",
    "site-config.json",
    "custom-projects.json",
    "project-overrides.json",
    "media-visibility.json",
  ];
  const wranglerBin = path.join(root, "node_modules", "wrangler", "bin", "wrangler.js");

  for (const file of files) {
    const dest = path.join(dataDir, file);
    const result = spawnSync(
      process.execPath,
      [
        wranglerBin,
        "r2",
        "object",
        "get",
        `itsaad-portfolio/cms/${file}`,
        "--file",
        dest,
        "--remote",
      ],
      { cwd: root, stdio: "inherit" },
    );
    if (result.status !== 0) {
      console.warn(`Could not refresh cms/${file} from R2; using the local copy.`);
    }
  }
}

await pullLiveCms();
run("node", ["scripts/prepare-assets.mjs"], { CF_BUILD: "1" });
await dropOversized(assetsDir);

const originals = await stripInstantExports();
try {
  run("npx", ["opennextjs-cloudflare", "build"], { CF_BUILD: "1" });
} finally {
  await restoreInstantExports(originals);
}
