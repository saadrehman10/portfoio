/** Homepage narrative copy and featured-chapter config (homepage only). */

export type FeaturedChapterCopy = {
  slug: string;
  clientLabel: string;
  headline: string;
  body: string;
  cta: string;
  href?: string;
  role?: string;
};

export const featuredChaptersCopy: FeaturedChapterCopy[] = [
  {
    slug: "unity-unity-game",
    clientLabel: "Unity — Real-time Gameplay & Environments",
    headline: "Built to play. Tuned to feel right.",
    body: "Unity systems, environments, and interactive prototypes shaped for performance, clarity, and player-facing polish—from first playable to shippable build.",
    cta: "Explore Project",
  },
  {
    slug: "unreal-fantasy-castle",
    clientLabel: "Unreal Engine — Immersive Worlds",
    headline: "Worlds you can walk through.",
    body: "Unreal environments and cinematic real-time scenes designed for presence—lighting, scale, and spatial storytelling that hold up in-engine.",
    cta: "Explore Project",
  },
  {
    slug: "explainer-app-animation",
    clientLabel: "XR — Augmented Reality Experience",
    headline: "Beyond the screen. Into the room.",
    body: "AR and XR experiences that place digital systems in physical space—built for real devices, real lighting, and real user behavior.",
    cta: "Explore Project",
  },
];

export const expertiseItems = [
  {
    id: "simulation",
    index: "01",
    title: "Real-Time Simulation & Digital Twins",
    body: "Physics-accurate environments, sensor simulation (LiDAR/RGB-D), and real-time C++ telemetry built in Unreal Engine 5 and Unity for robotics, industrial, and spatial training.",
    href: "/work#unreal",
    mediaSlug: "unreal-rts-mayram",
  },
  {
    id: "vision",
    index: "02",
    title: "Synthetic Data & Computer Vision",
    body: "Automated dataset generation pipelines (bounding boxes, depth maps, semantic segmentation) and ML/vision model integration wired into real-time 3D engines.",
    href: "/work#ai",
    mediaSlug: "product-animation-ai-product",
  },
  {
    id: "xr",
    index: "03",
    title: "Enterprise XR & Interactive 3D",
    body: "Production WebAR pipelines, interactive 3D product configurators, and spatial VR/MR applications engineered for strict frame budgets and cross-platform delivery.",
    href: "/work#xr",
    mediaSlug: "explainer-app-animation",
  },
  {
    id: "tooling",
    index: "04",
    title: "Engine Tooling & C++ Architecture",
    body: "Custom editor workflows, automated asset/LOD optimization pipelines, and low-latency networking/API bridges connecting 3D engines to Python AI backends.",
    href: "/work#unity",
    mediaSlug: "unity-unity-game",
  },
] as const;

export const processSteps = [
  {
    index: "01",
    title: "Scope",
    body: "We lock the platform, success metrics, references, and constraints—Unity, Unreal, AI pipeline, or XR device targets.",
  },
  {
    index: "02",
    title: "Build",
    body: "I prototype early, iterate in-engine or in-model, and keep demos reviewable so decisions stay fast and visible.",
  },
  {
    index: "03",
    title: "Ship",
    body: "You get a stable build, documented handoff, and assets organized for the next sprint—not a black-box dump.",
  },
] as const;

/** Prefer named collaborations with project links; quotes flagged as unverified. */
export const trustEvidenceSlugs = [
  "unity-unity-game",
  "unreal-fantasy-castle",
  "explainer-app-animation",
] as const;

export const HERO_FALLBACK_MEDIA = "/assets/Untiy/Unity%20Game/Movie%20002.mp4";
