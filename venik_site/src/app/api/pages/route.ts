import { NextRequest, NextResponse } from "next/server";
import { readSiteData, upsertPage, deletePage } from "@/lib/storage";
import { UpsertPageInput } from "@/lib/types";

export async function GET() {
  const data = await readSiteData();
  return NextResponse.json({ pages: data.pages });
}

export async function POST(request: NextRequest) {
  const input = (await request.json()) as UpsertPageInput;
  if (!input.slug || !input.title) {
    return NextResponse.json({ error: "Missing slug or title" }, { status: 400 });
  }
  await upsertPage(input);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");
  if (!slug) return NextResponse.json({ error: "Missing slug" }, { status: 400 });
  await deletePage(slug);
  return NextResponse.json({ ok: true });
}

