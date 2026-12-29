import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import { envConfig } from "@/config/env.config";
import type { ApiResponse } from "@/types/api.types";
import {
  clearTokenCookies,
  getAccessTokenCookie,
} from "@/shared/actions/token.action.cookies";
import { clearUser } from "@/shared/store/authSlice";

export interface RefreshedTokensPayload {
  tokens?: {
    accessToken: string;
    refreshToken?: string | null;
  };
  accessToken?: string;
  refreshToken?: string | null;
}

class RequestMutex {
  private queue: Array<() => void> = [];
  private locked = false;

  isLocked(): boolean {
    return this.locked;
  }

  async acquire(): Promise<() => void> {
    if (!this.locked) {
      this.locked = true;
      return () => this.release();
    }
    await this.waitForUnlock();
    return this.acquire();
  }

  async waitForUnlock(): Promise<void> {
    if (!this.locked) return;
    await new Promise<void>((resolve) => {
      this.queue.push(resolve);
    });
  }

  private release(): void {
    this.locked = false;
    const next = this.queue.shift();
    if (next) {
      next();
    }
  }
}

const refreshMutex = new RequestMutex();

const rawBaseQuery = fetchBaseQuery({
  baseUrl: envConfig.apiBaseUrl,
  credentials: "include",
  prepareHeaders: async (headers) => {
    const token = await getAccessTokenCookie();
    if (token) {
      headers.set("authorization", `Bearer ${token}`);
    }
    return headers;
  },
});

// Refresh is handled by this Next.js app so the HttpOnly refresh cookie can
// be read server-side and the backend never receives the expired bearer token.
const refreshBaseQuery = fetchBaseQuery({
  baseUrl: "",
  credentials: "include",
});

export const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  await refreshMutex.waitForUnlock();

  let result = await rawBaseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401) {
    if (!refreshMutex.isLocked()) {
      const release = await refreshMutex.acquire();
      try {
        const refreshResult = await refreshBaseQuery(
          {
            url: "/api/auth/refresh",
            method: "POST",
          },
          api,
          extraOptions
        );

        const response = refreshResult.data as
          | ApiResponse<RefreshedTokensPayload>
          | undefined;

        const nextAccessToken =
          response?.payload?.tokens?.accessToken ?? response?.payload?.accessToken;
        if (response?.success && nextAccessToken) {
          result = await rawBaseQuery(args, api, extraOptions);
        } else {
          await clearTokenCookies();
          api.dispatch(clearUser());
        }
      } finally {
        release();
      }
    } else {
      await refreshMutex.waitForUnlock();
      result = await rawBaseQuery(args, api, extraOptions);
    }
  }

  return result;
};

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["User", "Orders", "Products", "Colors", "Tags", "Collections", "CollectionThemes"],
  endpoints: () => ({}),
});
