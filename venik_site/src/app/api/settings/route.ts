import { NextRequest, NextResponse } from "next/server";
import { readSiteData, setSettings } from "@/lib/storage";
import { SiteSettings } from "@/lib/types";

export async function GET() {
  const data = await readSiteData();
  return NextResponse.json({ settings: data.settings });
}

export async function POST(request: NextRequest) {
  const settings = (await request.json()) as SiteSettings;
  if (!settings?.siteName) return NextResponse.json({ error: "Invalid settings" }, { status: 400 });
  await setSettings(settings);
  return NextResponse.json({ ok: true });
}

