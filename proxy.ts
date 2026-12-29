import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ACCESS_TOKEN_COOKIE = "fasco_access_token";
const REFRESH_TOKEN_COOKIE = "fasco_refresh_token";

const PUBLIC_ROUTES = ["/login", "/forgot-password", "/reset-password"];

function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

function hasValidCookie(request: NextRequest, name: string): boolean {
  const val = request.cookies.get(name)?.value;
  return Boolean(val && val !== "undefined" && val !== "null");
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasAccessToken = hasValidCookie(request, ACCESS_TOKEN_COOKIE);
  const hasRefreshToken = hasValidCookie(request, REFRESH_TOKEN_COOKIE);
  const isAuthenticated = hasAccessToken || hasRefreshToken;

  console.log(
    `[proxy] ${pathname} accessToken=${hasAccessToken} refreshToken=${hasRefreshToken}`,
  );

  if (isPublicRoute(pathname)) {
    return NextResponse.next();
  }

  if (isAuthenticated) {
    return NextResponse.next();
  }

  const callbackUrl = `${pathname}${search}`;

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("callbackUrl", callbackUrl);

  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|webp|gif|ico|css|js|woff2?)$).*)",
  ],
};
