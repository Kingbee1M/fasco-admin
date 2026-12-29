export interface AppEnvConfig {
  apiBaseUrl: string;
  authRefreshEndpoint: string;
}

function normalizeUrl(url: string): string {
  return url.replace(/\/+$/, "");
}

export const envConfig: AppEnvConfig = {
  apiBaseUrl: normalizeUrl(
    process.env.NEXT_PUBLIC_API_BASE_URL || ""
  ),
  authRefreshEndpoint:
    process.env.NEXT_PUBLIC_AUTH_REFRESH_ENDPOINT || "/admin/auth/refresh",
};
