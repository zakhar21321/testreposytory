import { promises as fs } from "fs";
import path from "path";
import { SiteData, UpsertPageInput } from "@/lib/types";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "site.json");

async function ensureDataDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

export async function readSiteData(): Promise<SiteData> {
  await ensureDataDir();
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    return JSON.parse(raw) as SiteData;
  } catch (error: unknown) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      const empty: SiteData = {
        settings: {
          siteName: "Venik",
          tagline: "Сайт на основе наработки",
          theme: { primaryColorHex: "#0ea5e9", accentColorHex: "#22c55e", darkMode: false },
          footerText: "© Venik",
        },
        menu: [],
        pages: [],
        messages: [],
      };
      await writeSiteData(empty);
      return empty;
    }
    throw error;
  }
}

export async function writeSiteData(data: SiteData): Promise<void> {
  await ensureDataDir();
  const json = JSON.stringify(data, null, 2);
  await fs.writeFile(DATA_FILE, json, "utf-8");
}

export async function upsertPage(input: UpsertPageInput): Promise<void> {
  const data = await readSiteData();
  const now = new Date().toISOString();
  const pageIndex = data.pages.findIndex((p) => p.slug === input.slug);
  const updated = { ...input, updatedAt: input.updatedAt ?? now };
  if (pageIndex >= 0) {
    data.pages[pageIndex] = updated;
  } else {
    data.pages.push(updated);
  }
  await writeSiteData(data);
}

export async function deletePage(slug: string): Promise<void> {
  const data = await readSiteData();
  data.pages = data.pages.filter((p) => p.slug !== slug);
  await writeSiteData(data);
}

export async function addContactMessage(name: string, email: string, message: string) {
  const data = await readSiteData();
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const createdAt = new Date().toISOString();
  data.messages.unshift({ id, name, email, message, createdAt, read: false });
  await writeSiteData(data);
}

export async function markMessageRead(id: string, read: boolean) {
  const data = await readSiteData();
  const m = data.messages.find((x) => x.id === id);
  if (m) {
    m.read = read;
    await writeSiteData(data);
  }
}

export async function setMenu(items: SiteData["menu"]): Promise<void> {
  const data = await readSiteData();
  data.menu = [...items].sort((a, b) => a.order - b.order);
  await writeSiteData(data);
}

export async function setSettings(settings: SiteData["settings"]): Promise<void> {
  const data = await readSiteData();
  data.settings = settings;
  await writeSiteData(data);
}

