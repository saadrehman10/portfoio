export type PortfolioMedia = {
  src: string;
  type: "image" | "video" | "embed" | "file";
  title?: string;
};

export type PortfolioLink = {
  label: string;
  href: string;
};

export type PortfolioCategory = {
  id: string;
  label: string;
  description: string;
  order: number;
  enabled: boolean;
  hue: string;
  accent: string;
};

export type PortfolioProject = {
  slug: string;
  title: string;
  categoryId: string;
  summary: string;
  description: string;
  year: string;
  role: string;
  cover: string;
  media: PortfolioMedia[];
  links: PortfolioLink[];
  featured: boolean;
  published: boolean;
  order: number;
};

export type PortfolioHome = {
  eyebrow: string;
  headline: string;
  description: string;
  heroMedia: string;
  featuredSlugs: string[];
};

export type PortfolioWork = {
  eyebrow: string;
  headline: string;
  introduction: string;
};

export type PortfolioStore = {
  version: 1;
  categories: PortfolioCategory[];
  projects: PortfolioProject[];
  home: PortfolioHome;
  work: PortfolioWork;
  updatedAt: string;
};
