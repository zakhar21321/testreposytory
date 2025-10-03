import { NextRequest, NextResponse } from "next/server";
import { readSiteData, setMenu } from "@/lib/storage";
import { MenuItem } from "@/lib/types";

export async function GET() {
  const data = await readSiteData();
  return NextResponse.json({ menu: data.menu });
}

export async function POST(request: NextRequest) {
  const { menu } = (await request.json()) as { menu: MenuItem[] };
  if (!Array.isArray(menu)) return NextResponse.json({ error: "Invalid menu" }, { status: 400 });
  await setMenu(menu);
  return NextResponse.json({ ok: true });
}

