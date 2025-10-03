import { NextRequest, NextResponse } from "next/server";
import { addContactMessage, readSiteData } from "@/lib/storage";

export async function GET() {
  const data = await readSiteData();
  return NextResponse.json({ messages: data.messages });
}

export async function POST(request: NextRequest) {
  const { name, email, message } = (await request.json()) as {
    name: string;
    email: string;
    message: string;
  };
  if (!name || !email || !message) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }
  await addContactMessage(name, email, message);
  return NextResponse.json({ ok: true });
}

