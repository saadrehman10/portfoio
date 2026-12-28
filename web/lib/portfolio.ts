import { cache } from "react";
import { unstable_noStore as noStore } from "next/cache";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Project } from "./content";
import { isEmbed, isVideo } from "./media";
import type {
  PortfolioCategory,
  PortfolioHome,
  PortfolioMedia,
  PortfolioProject,
  PortfolioStore,
  PortfolioWork,
} from "./portfolio-types";
import projectsData from "./projects.json";

export type {
  PortfolioCategory,
  PortfolioHome,
  PortfolioLink,
  PortfolioMedia,
  PortfolioProject,
  PortfolioStore,
  PortfolioWork,
} from "./portfolio-types";

const FILE = path.join(process.cwd(), "data", "portfolio.json");

const DEFAULT_CATEGORIES: PortfolioCategory[] = [
  {
    id: "unity",
    label: "Unity",
    description: "Unity gameplay, tools, environments, and interactive builds.",
    order: 0,
    enabled: true,
    hue: "#0f1a14",
    accent: "#6bcf8e",
  },
  {
    id: "unreal",
    label: "Unreal",
    description: "Unreal Engine worlds, cinematics, and real-time experiences.",
    order: 1,
    enabled: true,
    hue: "#10141c",
    accent: "#5b8cff",
  },
  {
    id: "ai",
    label: "AI / ML",
    description: "AI, machine learning, and computer-vision features.",
    order: 2,
    enabled: true,
    hue: "#141018",
    accent: "#c084fc",
  },
  {
    id: "three-d",
    label: "3D",
    description: "3D art, visualization, animation, and product imagery.",
    order: 3,
    enabled: true,
    hue: "#16120e",
    accent: "#f0a45c",
  },
  {
    id: "xr",
    label: "XR",
    description: "AR, VR, and spatial experiences.",
    order: 4,
    enabled: true,
    hue: "#0e1418",
    accent: "#38bdf8",
  },
];

const DEFAULT_HOME: PortfolioHome = {
  eyebrow: "Saad ur Rehman / Real-Time Simulation · Physical AI · Unreal Engine 5 · XR",
  headline: "Real-time simulation. Intelligent physical systems.",
  description:
    "I architect Unreal Engine 5 (C++) simulations, synthetic computer-vision pipelines, and production XR/3D applications—bridging real-time physics with autonomous AI systems.",
  heroMedia: "/assets/Untiy/Unity%20Game/Movie_002.mp4",
  featuredSlugs: [],
};

const DEFAULT_WORK: PortfolioWork = {
  eyebrow: "work",
  headline: "selected projects.",
  introduction:
    "Browse by category. Each project holds its own description, links, and media.",
};

function mapLegacyCategory(category: string) {
  if (category === "unity" || category === "unreal" || category === "ai" || category === "xr") {
    return category;
  }
  if (category === "three-d") return "three-d";
  return "three-d";
}

function mediaType(src: string): PortfolioMedia["type"] {
  if (isVideo(src)) return "video";
  if (isEmbed(src)) return "embed";
  if (/\.(gif|png|jpe?g|webp|jfif|avif|svg)(\?|$)/i.test(src) || src.startsWith("/")) return "image";
  return "file";
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 64);
}

export function makeSlug(value: string, fallback = "item") {
  return slugify(value) || fallback;
}

export function buildSeedPortfolio(): PortfolioStore {
  const raw = projectsData as Array<{
    category: string;
    slug: string;
    title: string;
    folder: string;
    summary: string;
    cover: string;
    media: string[];
  }>;

  const projects: PortfolioProject[] = raw.map((item, index) => {
    const media = (item.media?.length ? item.media : [item.cover]).filter(Boolean).map((src) => ({
      src,
      type: mediaType(src),
    }));
    return {
      slug: item.slug,
      title: item.title,
      categoryId: mapLegacyCategory(item.category),
      summary: item.summary,
      description: item.summary,
      year: "2024–2026",
      role: "Lead Technical Developer",
      cover: item.cover || media[0]?.src || "",
      media,
      links: [],
      featured: index < 6,
      published: true,
      order: index,
    };
  });

  return {
    version: 1,
    categories: DEFAULT_CATEGORIES,
    projects,
    home: {
      ...DEFAULT_HOME,
      featuredSlugs: projects.filter((project) => project.featured).map((project) => project.slug),
    },
    work: DEFAULT_WORK,
    updatedAt: new Date().toISOString(),
  };
}

function asString(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function normalizeMedia(item: unknown): PortfolioMedia | null {
  if (!item || typeof item !== "object") {
    if (typeof item === "string" && item.trim()) {
      return { src: item.trim(), type: mediaType(item.trim()) };
    }
    return null;
  }
  const row = item as Partial<PortfolioMedia>;
  const src = asString(row.src).trim();
  if (!src) return null;
  const type = row.type === "video" || row.type === "embed" || row.type === "file" || row.type === "image"
    ? row.type
    : mediaType(src);
  return { src, type, title: asString(row.title) || undefined };
}

export function normalizePortfolio(raw: unknown): PortfolioStore {
  const seed = buildSeedPortfolio();
  if (!raw || typeof raw !== "object") return seed;
  const data = raw as Partial<PortfolioStore>;

  const categories = Array.isArray(data.categories) && data.categories.length
    ? data.categories.map((item, index) => ({
        id: makeSlug(asString(item.id) || asString(item.label), `category-${index + 1}`),
        label: asString(item.label, `Category ${index + 1}`),
        description: asString(item.description),
        order: Number.isFinite(item.order) ? Number(item.order) : index,
        enabled: item.enabled !== false,
        hue: asString(item.hue, "#16120e"),
        accent: asString(item.accent, "#f0a45c"),
      }))
    : seed.categories;

  const categoryIds = new Set(categories.map((item) => item.id));
  const fallbackCategory = categories[0]?.id ?? "three-d";

  const projects = Array.isArray(data.projects)
    ? data.projects.map((item, index) => {
        const media = Array.isArray(item.media)
          ? item.media.map(normalizeMedia).filter((entry): entry is PortfolioMedia => Boolean(entry))
          : [];
        const cover = asString(item.cover) || media[0]?.src || "";
        const categoryId = categoryIds.has(asString(item.categoryId))
          ? asString(item.categoryId)
          : fallbackCategory;
        return {
          slug: makeSlug(asString(item.slug) || asString(item.title), `project-${index + 1}`),
          title: asString(item.title, `Project ${index + 1}`),
          categoryId,
          summary: asString(item.summary),
          description: asString(item.description, asString(item.summary)),
          year: asString(item.year, "2024–2026"),
          role: asString(item.role),
          cover,
          media: media.length ? media : cover ? [{ src: cover, type: mediaType(cover) }] : [],
          links: Array.isArray(item.links)
            ? item.links
                .map((link) => ({
                  label: asString(link.label).trim(),
                  href: asString(link.href).trim(),
                }))
                .filter((link) => link.label && link.href)
            : [],
          featured: Boolean(item.featured),
          published: item.published !== false,
          order: Number.isFinite(item.order) ? Number(item.order) : index,
        } satisfies PortfolioProject;
      })
    : seed.projects;

  const featuredSlugs = Array.isArray(data.home?.featuredSlugs)
    ? data.home!.featuredSlugs.map(String).filter((slug) => projects.some((project) => project.slug === slug))
    : projects.filter((project) => project.featured).map((project) => project.slug);

  return {
    version: 1,
    categories: [...categories].sort((a, b) => a.order - b.order),
    projects: [...projects].sort((a, b) => a.order - b.order),
    home: {
      ...DEFAULT_HOME,
      ...data.home,
      featuredSlugs,
    },
    work: {
      ...DEFAULT_WORK,
      ...data.work,
    },
    updatedAt: asString(data.updatedAt, new Date().toISOString()),
  };
}

async function readLocal(): Promise<PortfolioStore> {
  try {
    const raw = await readFile(FILE, "utf8");
    return normalizePortfolio(JSON.parse(raw));
  } catch {
    return buildSeedPortfolio();
  }
}

async function readPortfolioImpl(): Promise<PortfolioStore> {
  noStore();
  return readLocal();
}

export const readPortfolio = cache(readPortfolioImpl);

export async function writePortfolio(store: PortfolioStore) {
  const next = normalizePortfolio({
    ...store,
    updatedAt: new Date().toISOString(),
  });
  await mkdir(path.dirname(FILE), { recursive: true });
  await writeFile(FILE, `${JSON.stringify(next, null, 2)}\n`, "utf8");
  return next;
}

export function categoryMap(store: PortfolioStore) {
  return new Map(store.categories.map((category) => [category.id, category]));
}

export function toPublicProject(project: PortfolioProject, store: PortfolioStore): Project {
  const category = categoryMap(store).get(project.categoryId);
  const media = project.media.map((item) => item.src);
  const cover = project.cover || media[0] || "";
  return {
    slug: project.slug,
    title: project.title,
    category: project.categoryId,
    categoryLabel: category?.label ?? project.categoryId,
    folder: `portfolio/${project.slug}`,
    summary: project.summary,
    description: project.description,
    cover,
    media: media.length ? media : cover ? [cover] : [],
    year: project.year,
    role: project.role,
    services: category ? [category.label] : [],
    links: project.links,
    hue: category?.hue ?? "#16120e",
    accent: category?.accent ?? "#f0a45c",
    kind: "product",
  };
}

export function publishedProjects(store: PortfolioStore): Project[] {
  return store.projects
    .filter((project) => project.published)
    .sort((a, b) => a.order - b.order)
    .map((project) => toPublicProject(project, store));
}

export function workLayoutFromPortfolio(store: PortfolioStore) {
  return store.categories
    .filter((category) => category.enabled)
    .sort((a, b) => a.order - b.order)
    .map((category) => ({
      id: category.id,
      label: category.label,
      sections: [
        {
          id: category.id,
          label: category.label,
          hue: category.hue,
          accent: category.accent,
          kind: "product" as const,
        },
      ],
    }));
}
