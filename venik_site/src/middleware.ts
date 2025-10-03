import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  // Simple read-only protection for /api in production can be added here.
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin"],
};

