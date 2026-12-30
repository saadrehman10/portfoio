import { cache } from "react";
import path from "node:path";
import { readCmsText, writeCmsText } from "./cms-json";
import type { ProjectCategory } from "./content";

export type ProjectStoryBlock = {
  title: string;
  body: string;
};

export type ProjectOverride = {
  active: boolean;
  category?: ProjectCategory;
  /** Canonical cover/thumbnail. Must be one of the project's media paths. */
  cover?: string;
  title?: string;
  summary?: string;
  role?: string;
  /** Optional ordered media list (paths under /assets or /…). */
  media?: string[];
  /**
   * Written review IDs to show on the project page.
   * Omit for automatic source mapping. Empty array hides written reviews.
   */
  reviewIds?: string[];
  /** Per-project case-study page customization */
  pageHeadline?: string;
  pageOverview?: string;
  storyBlocks?: ProjectStoryBlock[];
  ctaLabel?: string;
};

export type ProjectOverridesStore = {
  version: 1;
  overrides: Record<string, ProjectOverride>;
};

const EMPTY: ProjectOverridesStore = { version: 1, overrides: {} };

function localPath() {
  return path.join(process.cwd(), "data", "project-overrides.json");
}

async function readLocal(): Promise<ProjectOverridesStore> {
  try {
    const raw = await readCmsText(localPath());
    if (!raw) return EMPTY;
    return JSON.parse(raw) as ProjectOverridesStore;
  } catch {
    return EMPTY;
  }
}

async function writeLocal(data: ProjectOverridesStore) {
  await writeCmsText(localPath(), JSON.stringify(data, null, 2));
}

async function readProjectOverridesImpl(): Promise<ProjectOverridesStore> {
  return readLocal();
}

export const readProjectOverrides = cache(readProjectOverridesImpl);

export async function writeProjectOverrides(data: ProjectOverridesStore) {
  await writeLocal(data);
}
