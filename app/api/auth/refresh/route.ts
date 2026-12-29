import { cookies } from "next/headers";
import { envConfig } from "@/config/env.config";

const ACCESS_TOKEN_COOKIE = "fasco_access_token";
const REFRESH_TOKEN_COOKIE = "fasco_refresh_token";
const isProd = process.env.NODE_ENV === "production";

type RefreshResponse = {
  success?: boolean;
  payload?: {
    tokens?: { accessToken?: string; refreshToken?: string | null };
    accessToken?: string;
    refreshToken?: string | null;
  };
};

export async function POST() {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;

  if (!refreshToken) {
    return Response.json(
      { success: false, message: "Refresh token is missing." },
      { status: 401 },
    );
  }

  if (!envConfig.apiBaseUrl) {
    return Response.json(
      { success: false, message: "API base URL is not configured." },
      { status: 500 },
    );
  }

  try {
    const configuredEndpoint = envConfig.authRefreshEndpoint === "/api/auth/refresh"
      ? "/admin/auth/refresh"
      : envConfig.authRefreshEndpoint;
    const endpoint = /^https?:\/\//i.test(configuredEndpoint)
      ? configuredEndpoint
      : `${envConfig.apiBaseUrl}/${configuredEndpoint.replace(/^\/+/, "")}`;
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ refreshToken }),
      cache: "no-store",
    });
    const rawBody = await upstream.text();
    let body: RefreshResponse | Record<string, unknown> | null = null;

    try {
      body = rawBody ? JSON.parse(rawBody) as RefreshResponse : null;
    } catch {
      body = { message: rawBody || "The refresh endpoint returned an invalid response." };
    }

    const responseBody = body as RefreshResponse | null;
    const accessToken = responseBody?.payload?.tokens?.accessToken ??
      responseBody?.payload?.accessToken;
    const rotatedRefreshToken = responseBody?.payload?.tokens?.refreshToken ??
      responseBody?.payload?.refreshToken;

    if (upstream.ok && responseBody?.success && accessToken) {
      cookieStore.set(ACCESS_TOKEN_COOKIE, accessToken, {
        httpOnly: true,
        secure: isProd,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24,
      });

      if (rotatedRefreshToken) {
        cookieStore.set(REFRESH_TOKEN_COOKIE, rotatedRefreshToken, {
          httpOnly: true,
          secure: isProd,
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 24 * 30,
        });
      }
    }

    return Response.json(
      body ?? { success: false, message: "The refresh endpoint returned an empty response." },
      { status: upstream.status },
    );
  } catch {
    return Response.json(
      { success: false, message: "Could not reach the token refresh endpoint." },
      { status: 502 },
    );
  }
}
