import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // App routes default entry: send bare /app paths to home dashboard
  if (pathname === "/app" || pathname === "/dashboard") {
    return NextResponse.redirect(new URL("/home", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/app", "/dashboard"],
};
