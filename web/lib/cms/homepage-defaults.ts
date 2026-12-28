import {
  expertiseItems,
  featuredChaptersCopy,
  HERO_FALLBACK_MEDIA,
  processSteps,
} from "@/lib/homepage-content";
import { UPWORK_PROFILE_URL } from "@/lib/site-links";
import type { ThemeColors, ThemePresetId } from "@/lib/themes";
import { DEFAULT_THEME_PRESET, getPreset } from "@/lib/themes";

export type FeaturedProjectPlacement = {
  slug: string;
  enabled: boolean;
  clientLabel: string;
  headline: string;
  body: string;
  cta: string;
  href?: string;
  role?: string;
  /** Optional media override (path under /assets/…). */
  mediaSrc: string;
};

export type HomepageStore = {
  hero: {
    eyebrow: string;
    headline: string;
    description: string;
    primaryCtaLabel: string;
    primaryCtaHref: string;
    secondaryCtaLabel: string;
    secondaryCtaHref: string;
    scrollLabel: string;
    mediaSrc: string;
  };
  featuredProjects: FeaturedProjectPlacement[];
  expertise: {
    eyebrow: string;
    title: string;
    description: string;
    items: Array<{
      id: string;
      index: string;
      title: string;
      body: string;
      href: string;
      mediaSlug: string;
      enabled: boolean;
    }>;
  };
  process: {
    eyebrow: string;
    title: string;
    description: string;
    steps: Array<{ index: string; title: string; body: string; enabled: boolean }>;
  };
  trust: {
    eyebrow: string;
    title: string;
    description: string;
    support: string;
    enabled: boolean;
    reviewIds: string[];
  };
  about: {
    eyebrow: string;
    title: string;
    paragraph1: string;
    paragraph2: string;
    ctaLabel: string;
    ctaHref: string;
  };
  finalCta: {
    eyebrow: string;
    title: string;
    description: string;
    closing: string;
    primaryLabel: string;
    primaryHref: string;
    secondaryLabel: string;
    secondaryHref: string;
  };
};

export type GlobalSiteSettings = {
  upworkUrl: string;
  footerLabel: string;
  footerHeadline: string;
  footerDescription: string;
  footerTagline: string;
  siteTitle: string;
  /** Active theme preset, or `custom` when using themeColors fully. */
  themePreset: ThemePresetId;
  /** Color tokens — used when themePreset is `custom`, or as overrides snapshot. */
  themeColors: ThemeColors;
};

export type SkillGroup = {
  title: string;
  items: string;
};

export type AboutPageStore = {
  eyebrow: string;
  name: string;
  headline: string;
  location: string;
  intro: string;
  objective: string;
  skillGroups: SkillGroup[];
  educationTitle: string;
  educationPeriod: string;
  educationSchool: string;
  certificates: Array<{ title: string; detail: string }>;
  ctaPrimaryLabel: string;
  ctaPrimaryHref: string;
  ctaSecondaryLabel: string;
  ctaSecondaryHref: string;
  /** @deprecated kept for older drafts */
  startTitle?: string;
  startBody?: string;
  finishTitle?: string;
  finishBody?: string;
  hireTitle?: string;
  hireBody?: string;
  editorialFlag?: string;
};

export type ServicesPageStore = {
  eyebrow: string;
  headline: string;
  intro: string;
  offers: Array<{ title: string; detail: string; tools?: string; enabled: boolean }>;
};

export type ExperienceJob = {
  title: string;
  company: string;
  location: string;
  period: string;
  summary: string;
  bullets: string[];
};

export type ExperiencePageStore = {
  eyebrow: string;
  headline: string;
  intro: string;
  jobs: ExperienceJob[];
};

export type ContactPageStore = {
  eyebrow: string;
  headline: string;
  intro: string;
  email: string;
  phone: string;
  cvUrl: string;
  cvLabel: string;
  formVisible: boolean;
  formNote: string;
  successMessage: string;
  errorMessage: string;
  /** @deprecated prefer contact form / email */
  upworkLabel: string;
};

export type PagesStore = {
  about: AboutPageStore;
  services: ServicesPageStore;
  experience: ExperiencePageStore;
  contact: ContactPageStore;
};

export function buildDefaultPages(): PagesStore {
  return {
    about: {
      eyebrow: "about",
      name: "Saad ur Rehman",
      headline: "Real-Time Simulation · Physical AI · XR",
      location: "Karachi, Pakistan",
      intro:
        "I architect Unreal Engine 5 (C++) simulations, synthetic computer-vision pipelines, and production XR/3D applications, with 1.5+ years of commercial delivery from Karachi and remote teams.",
      objective:
        "AR/VR and game developer experienced in building immersive applications and simulations using Unity (AR Foundation, OpenXR) and Unreal Engine 5. Also experienced in developing and training AI models for computer vision—especially CNNs—including dataset preparation, model optimization, and evaluation for image classification and visual recognition.",
      skillGroups: [
        {
          title: "Game engines",
          items:
            "Unity 3D (C#), Unreal Engine 5 (Blueprints), PlayCanvas, real-time rendering, lighting, physics",
        },
        {
          title: "AR development",
          items:
            "Unity AR Foundation, Vuforia, ARCore, ARKit, DeepAR, OpenXR, geospatial anchors, image/object tracking, scene understanding",
        },
        {
          title: "VR / XR",
          items:
            "Unreal VR template, Blueprint VR interactions, Meta Quest / HTC Vive, Unity XR Interaction Toolkit, LOD & level streaming, motion controllers, teleportation & smooth locomotion",
        },
        {
          title: "AI & computer vision",
          items:
            "Python, OpenCV, NumPy, Pandas, PyTorch, TensorFlow/Keras, YOLO, object detection, classification, segmentation, data annotation & augmentation, ONNX",
        },
        {
          title: "Mobile & web",
          items: "Flutter (Dart), React, Next.js, Astro, Firebase, REST APIs, responsive UI, state management",
        },
        {
          title: "Cloud & tools",
          items:
            "Firebase, AWS (EC2, S3), Supabase, n8n, Linux, Git/GitHub, Figma, Blender basics, Adobe Illustrator & Photoshop",
        },
      ],
      educationTitle: "Bachelor of Science in Software Engineering",
      educationPeriod: "Feb 2021 – Feb 2025",
      educationSchool: "University of Karachi, Karachi",
      certificates: [
        {
          title: "Game Development — LearnEasy.pk (Innovista)",
          detail:
            "Unity fundamentals, C# scripting, and 2D/3D game mechanics with playable project work.",
        },
        {
          title: "Flutter Development — Hazza Institute of Technology",
          detail: "Dart, widget-based UI, and Firebase-backed cross-platform apps.",
        },
        {
          title: "Cloud Solution Architecture — Hazza Institute of Technology",
          detail: "AWS services, Linux server management, and scalable cloud-native deployment.",
        },
        {
          title: "MERN Stack Development — Saylani Mass IT Training",
          detail: "MongoDB, Express, React, Node—full-stack apps and REST APIs.",
        },
      ],
      ctaPrimaryLabel: "View experience",
      ctaPrimaryHref: "/experience",
      ctaSecondaryLabel: "Contact me",
      ctaSecondaryHref: "/contact",
      editorialFlag: "",
    },
    services: {
      eyebrow: "services",
      headline: "what you can hire me for.",
      intro:
        "Simulation, synthetic vision, enterprise XR, and engine tooling for teams shipping physical AI and real-time 3D systems.",
      offers: [
        {
          title: "Real-Time Simulation & Digital Twins",
          detail:
            "Physics-accurate environments, sensor simulation (LiDAR/RGB-D), and real-time C++ telemetry built in Unreal Engine 5 and Unity for robotics, industrial, and spatial training.",
          tools: "Unreal Engine 5 · Unity · C++ · LiDAR / RGB-D · Telemetry",
          enabled: true,
        },
        {
          title: "Synthetic Data & Computer Vision",
          detail:
            "Automated dataset generation pipelines (bounding boxes, depth maps, semantic segmentation) and ML/vision model integration wired into real-time 3D engines.",
          tools: "Synthetic data · Segmentation · Depth maps · Python · CV models",
          enabled: true,
        },
        {
          title: "Enterprise XR & Interactive 3D",
          detail:
            "Production WebAR pipelines, interactive 3D product configurators, and spatial VR/MR applications engineered for strict frame budgets and cross-platform delivery.",
          tools: "WebAR · VR / MR · Configurators · Frame budgets",
          enabled: true,
        },
        {
          title: "Engine Tooling & C++ Architecture",
          detail:
            "Custom editor workflows, automated asset/LOD optimization pipelines, and low-latency networking/API bridges connecting 3D engines to Python AI backends.",
          tools: "Editor tooling · LOD pipelines · C++ · Python bridges",
          enabled: true,
        },
      ],
    },
    experience: {
      eyebrow: "experience",
      headline: "where the work got shipped.",
      intro:
        "Roles across game development, AR/VR production, and data systems—always focused on builds you can run and metrics you can trust.",
      jobs: [
        {
          title: "Jr Game Developer",
          company: "Techversol",
          location: "Karachi, Pakistan · Full-time, Onsite",
          period: "June 2025 – Present",
          summary:
            "Contributing to interactive 2D/3D games and immersive AR/VR applications in Unity and Unreal Engine. Previously Game Developer Intern (Apr 2025 – May 2025).",
          bullets: [
            "Developed and optimized 2D/3D games in Unity for mobile platforms.",
            "Built AR apps in Unity and Unreal using marker-based, markerless, Google Cloud Anchors, and Geospatial Anchors.",
            "Created VR simulations for Oculus Quest and HTC Vive with interactive environments.",
            "Improved XR performance with level streaming and LOD systems.",
            "Developing and training CNN-based computer vision models.",
          ],
        },
        {
          title: "Game Developer Intern",
          company: "Linchpin Global",
          location: "Karachi, Pakistan · Full-time, Onsite",
          period: "Nov 2024 – Feb 2025",
          summary:
            "Focused on AR/VR for real estate visualization—Unity, Vuforia, XR Toolkit, and Unreal Engine 5 walkthroughs.",
          bullets: [
            "Built AR applications with marker-based and markerless tracking for real estate visualization.",
            "Created immersive VR environments with Unity XR Toolkit and OpenXR for Quest and related headsets.",
            "Built 360° virtual tours and interactive walkthroughs in Unreal Engine 5 with cinematic lighting and navigation.",
            "Integrated interactive 3D models, UI, and spatial audio for stronger immersion.",
          ],
        },
        {
          title: "Data Automation & Reporting Specialist",
          company: "Billing Expert",
          location: "Pearland, USA · Full-time, Remote",
          period: "Jan 2023 – Jan 2024",
          summary:
            "Automated reporting and dashboards for business operations—bridging data sources into decisions.",
          bullets: [
            "Designed and maintained interactive Power BI dashboards for key business metrics.",
            "Automated data-entry workflows with Power Automate and n8n to cut manual errors.",
            "Integrated Excel and SQL sources for real-time synchronization across platforms.",
          ],
        },
      ],
    },
    contact: {
      eyebrow: "contact",
      headline: "tell me what you're building.",
      intro:
        "Share the platform, brief, references, and timeline. Unity, Unreal, AI/CV, 3D, or XR—start with the outcome and I'll reply with next steps.",
      email: "saadrehman264@hotmail.com",
      phone: "+92 313 2274337",
      cvUrl: "/Saad_Ur_Rehman_CV.pdf",
      cvLabel: "Download CV",
      formVisible: true,
      formNote: "Prefer a call or email? Use the details on the left—or send a note with the form.",
      successMessage: "Thanks — your note is saved. I'll get back to you soon.",
      errorMessage: "Could not save your message. Please try again or email me directly.",
      upworkLabel: "Contact me",
    },
  };
}

export function buildDefaultHomepage(): HomepageStore {
  return {
    hero: {
      eyebrow: "Saad ur Rehman / Real-Time Simulation · Physical AI · Unreal Engine 5 · XR",
      headline: "Real-time simulation. Intelligent physical systems.",
      description:
        "I architect Unreal Engine 5 (C++) simulations, synthetic computer-vision pipelines, and production XR/3D applications—bridging real-time physics with autonomous AI systems.",
      primaryCtaLabel: "Explore My Work",
      primaryCtaHref: "#selected-work",
      secondaryCtaLabel: "Contact me",
      secondaryCtaHref: "/contact",
      scrollLabel: "Scroll to Explore",
      mediaSrc: HERO_FALLBACK_MEDIA,
    },
    featuredProjects: featuredChaptersCopy.map((chapter) => ({
      ...chapter,
      enabled: true,
      mediaSrc: "",
    })),
    expertise: {
      eyebrow: "What I Build / 02",
      title: "Simulation, perception, and spatial systems.",
      description:
        "Real-time simulation, synthetic vision data, enterprise XR, and engine tooling—built so teams can train, test, and ship physical AI systems.",
      items: expertiseItems.map((item) => ({ ...item, enabled: true })),
    },
    process: {
      eyebrow: "My Process / 03",
      title: "From brief to build you can run.",
      description:
        "I keep milestones demoable. You see progress in the engine, in the model, or on device—not buried in slide decks.",
      steps: processSteps.map((step) => ({ ...step, enabled: true })),
    },
    trust: {
      eyebrow: "Commercial Track Record / 04",
      title: "Agency-delivered builds. End-to-end technical execution.",
      description:
        "Production feedback from commercial 3D, WebAR, and Unity/Unreal builds delivered as Lead Technical Developer via studio & agency partnerships.",
      support:
        "Client feedback from commercial contracts managed via my partner agency—where my partner led sales/client operations and I served as Lead Technical Developer.",
      enabled: true,
      reviewIds: ["r22", "r24", "r03", "r08", "r01", "r20", "r12", "r18"],
    },
    about: {
      eyebrow: "Behind the Work / 06",
      title: "Simulation, perception, and production systems.",
      paragraph1:
        "I'm Saad ur Rehman—based in Karachi, with 1.5+ years of commercial production experience delivering Unreal Engine 5 (C++), Unity (C#), XR, and ML/computer-vision work for local and remote teams.",
      paragraph2:
        "My focus is Sim-to-Real simulation, synthetic data, and scalable real-time systems that connect physics, perception, and interactive 3D.",
      ctaLabel: "More About Me",
      ctaHref: "/about",
    },
    finalCta: {
      eyebrow: "Build With Me / 05",
      title: "Need Unity, Unreal, AI, or XR?",
      description:
        "Whether you are shipping a game feature, an Unreal environment, a vision pipeline, or an AR/VR prototype—I can help you move from idea to runnable build.",
      closing: "Let's make the next milestone something your team can open and trust.",
      primaryLabel: "Contact me",
      primaryHref: "/contact",
      secondaryLabel: "Explore All Work",
      secondaryHref: "/work",
    },
  };
}

export function buildDefaultGlobal(): GlobalSiteSettings {
  const themePreset = DEFAULT_THEME_PRESET;
  return {
    upworkUrl: UPWORK_PROFILE_URL,
    footerLabel: "Saad ur Rehman / Real-Time Simulation & Physical AI",
    footerHeadline: "Build what users can run.",
    footerDescription:
      "Unreal Engine 5 simulation, synthetic computer vision, robotics telemetry, and enterprise XR—real-time systems made for production, not just demos.",
    footerTagline: "Engineered for play. Tuned for clarity.",
    siteTitle: "Saad ur Rehman | Real-Time Simulation · Physical AI · XR",
    themePreset,
    themeColors: { ...getPreset(themePreset).colors },
  };
}
