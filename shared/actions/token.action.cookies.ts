"use server";

import { cookies } from "next/headers";

const ACCESS_TOKEN_COOKIE = "fasco_access_token";
const REFRESH_TOKEN_COOKIE = "fasco_refresh_token";

const isProd = process.env.NODE_ENV === "production";

export interface StoredTokenCookies {
  accessToken: string | null;
  refreshToken: string | null;
}

export async function setTokenCookies(params: {
  accessToken: string;
  refreshToken?: string | null;
  rememberMe?: boolean;
}): Promise<void> {
  const cookieStore = await cookies();
  const maxAge = params.rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24; // 30d vs 1d

  cookieStore.set(ACCESS_TOKEN_COOKIE, params.accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge,
  });

  if (params.refreshToken) {
    cookieStore.set(REFRESH_TOKEN_COOKIE, params.refreshToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }
}

export async function getTokenCookies(): Promise<StoredTokenCookies> {
  const cookieStore = await cookies();
  return {
    accessToken: cookieStore.get(ACCESS_TOKEN_COOKIE)?.value ?? null,
    refreshToken: cookieStore.get(REFRESH_TOKEN_COOKIE)?.value ?? null,
  };
}

export async function getAccessTokenCookie(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(ACCESS_TOKEN_COOKIE)?.value ?? null;
}

export async function getRefreshTokenCookie(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(REFRESH_TOKEN_COOKIE)?.value ?? null;
}

export async function clearTokenCookies(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ACCESS_TOKEN_COOKIE);
  cookieStore.delete(REFRESH_TOKEN_COOKIE);
}