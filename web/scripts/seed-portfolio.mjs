import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const projects = JSON.parse(readFileSync(path.join(root, "lib", "projects.json"), "utf8"));

function mapCategory(category) {
  if (category === "unity" || category === "unreal" || category === "ai" || category === "xr") return category;
  return "three-d";
}

function mediaType(src) {
  if (/\.(mp4|webm|mov)(\?|$)/i.test(src)) return "video";
  if (/^https?:\/\//i.test(src) && !/\.(gif|png|jpe?g|webp|jfif|avif|svg)(\?|$)/i.test(src)) return "embed";
  return "image";
}

const categories = [
  { id: "unity", label: "Unity", description: "Unity gameplay, tools, environments, and interactive builds.", order: 0, enabled: true, hue: "#0f1a14", accent: "#6bcf8e" },
  { id: "unreal", label: "Unreal", description: "Unreal Engine worlds, cinematics, and real-time experiences.", order: 1, enabled: true, hue: "#10141c", accent: "#5b8cff" },
  { id: "ai", label: "AI / ML", description: "AI, machine learning, and computer-vision features.", order: 2, enabled: true, hue: "#141018", accent: "#c084fc" },
  { id: "three-d", label: "3D", description: "3D art, visualization, animation, and product imagery.", order: 3, enabled: true, hue: "#16120e", accent: "#f0a45c" },
  { id: "xr", label: "XR", description: "AR, VR, and spatial experiences.", order: 4, enabled: true, hue: "#0e1418", accent: "#38bdf8" },
];

const preferredFeatured = [
  "unity-unity-game",
  "unreal-fantasy-castle",
  "unreal-rts-mayram",
  "explainer-app-animation",
];

const seeded = projects.map((item, index) => {
  const mediaSrcs = (item.media?.length ? item.media : [item.cover]).filter(Boolean);
  return {
    slug: item.slug,
    title: item.title,
    categoryId: mapCategory(item.category),
    summary: item.summary,
    description: item.summary,
    year: "2024–2026",
    role: "Unity · Unreal · AI / ML · XR",
    cover: item.cover || mediaSrcs[0] || "",
    media: mediaSrcs.map((src) => ({ src, type: mediaType(src) })),
    links: [],
    featured: preferredFeatured.includes(item.slug),
    published: true,
    order: index,
  };
});

if (!seeded.some((project) => project.featured)) {
  for (const project of seeded.slice(0, 4)) project.featured = true;
}

const store = {
  version: 1,
  categories,
  projects: seeded,
  home: {
    eyebrow: "Saad ur Rehman / Unity · Unreal · AI / ML · XR",
    headline: "Real-time software. Intelligent systems.",
    description:
      "I build Unity and Unreal experiences, AI and computer-vision features, and XR products—helping teams ship interactive software that feels sharp in-engine and smart in production.",
    heroMedia: "/assets/Untiy/Unity%20Game/Movie%20002.mp4",
    featuredSlugs: preferredFeatured.filter((slug) => seeded.some((project) => project.slug === slug)),
  },
  work: {
    eyebrow: "work",
    headline: "selected projects.",
    introduction: "Browse by category. Each project holds its own description, links, and media.",
  },
  updatedAt: new Date().toISOString(),
};

mkdirSync(path.join(root, "data"), { recursive: true });
writeFileSync(path.join(root, "data", "portfolio.json"), `${JSON.stringify(store, null, 2)}\n`);
console.log(`Seeded portfolio.json with ${store.categories.length} categories and ${store.projects.length} projects`);
