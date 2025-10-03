export type ThemeSettings = {
  primaryColorHex: string;
  accentColorHex: string;
  darkMode: boolean;
};

export type SiteSettings = {
  siteName: string;
  tagline?: string;
  logoUrl?: string;
  footerText?: string;
  theme: ThemeSettings;
  contactEmail?: string;
};

export type MenuItem = {
  id: string;
  label: string;
  href: string;
  order: number;
};

export type SectionKind =
  | "hero"
  | "text"
  | "features"
  | "gallery"
  | "cta";

export type SectionBase = {
  id: string;
  title?: string;
  kind: SectionKind;
};

export type TextSection = SectionBase & {
  kind: "text";
  markdown: string;
};

export type HeroSection = SectionBase & {
  kind: "hero";
  headline: string;
  subheadline?: string;
  imageUrl?: string;
  ctaLabel?: string;
  ctaHref?: string;
};

export type FeaturesSection = SectionBase & {
  kind: "features";
  items: Array<{ icon?: string; title: string; description: string }>;
};

export type GallerySection = SectionBase & {
  kind: "gallery";
  images: Array<{ src: string; alt?: string }>; 
};

export type CtaSection = SectionBase & {
  kind: "cta";
  message: string;
  ctaLabel: string;
  ctaHref: string;
};

export type Section =
  | HeroSection
  | TextSection
  | FeaturesSection
  | GallerySection
  | CtaSection;

export type Page = {
  slug: string; // e.g. "home", "about"
  title: string;
  description?: string;
  sections: Section[];
  published: boolean;
  updatedAt: string; // ISO string
};

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string; // ISO
  read: boolean;
};

export type SiteData = {
  settings: SiteSettings;
  menu: MenuItem[];
  pages: Page[];
  messages: ContactMessage[];
};

export type UpsertPageInput = Omit<Page, "updatedAt"> & { updatedAt?: string };

