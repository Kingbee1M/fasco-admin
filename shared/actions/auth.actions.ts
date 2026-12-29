import { envConfig } from "@/config/env.config";
import {
  clearLoginDetailsCookie,
  saveLoginDetailsCookie,
} from "@/shared/actions/logindetails.action.cookies";
import {
  clearTokenCookies,
  setTokenCookies,
} from "@/shared/actions/token.action.cookies";
import { baseQueryWithReauth } from "@/utils/apiSlice"
import { clearUser, setUser, type AuthUser } from "@/shared/store/authSlice";
import type { AppDispatch, RootState } from "@/shared/store/store";
import type { ApiResponse } from "@/types/api.types";
import type {
  ForgotPasswordApiResponse,
  ForgotPasswordRequestBody,
  ForgotPasswordResponsePayload,
  LoginApiResponse,
  LoginRequestBody,
  LoginWithRememberMeRequestBody,
  RegisterApiResponse,
  RegisterRequestBody,
  ResetPasswordApiResponse,
  ResetPasswordRequestBody,
} from "@/types/auth.types";
import type { FetchArgs, FetchBaseQueryError } from "@reduxjs/toolkit/query/react";
import { persistor, resetStoreAction } from "@/shared/store/store";
import { apiSlice } from "@/utils/apiSlice";

export interface AuthActionResult<T = null> {
  ok: boolean;
  message: string;
  data?: T;
}

function extractApiErrorMessage(
  error: FetchBaseQueryError | unknown,
  fallback: string
): string {
  if (typeof error === "object" && error !== null) {
    if ("data" in error) {
      const apiErr = (error as { data?: Partial<ApiResponse<unknown>> }).data;
      if (typeof apiErr?.message === "string" && apiErr.message.length > 0) {
        return apiErr.message;
      }
      if (Array.isArray(apiErr?.error) && apiErr.error.length > 0) {
        return String(apiErr.error[0]);
      }
      if (typeof apiErr?.error === "string" && apiErr.error.length > 0) {
        return apiErr.error;
      }
    }

    if (
      "message" in error &&
      typeof (error as { message?: unknown }).message === "string"
    ) {
      return (error as { message: string }).message;
    }
  }

  return fallback;
}

async function sendAuthRequest<TResponse>(
  dispatch: AppDispatch,
  getState: () => RootState,
  args: string | FetchArgs
): Promise<
  | { ok: true; data: ApiResponse<TResponse> }
  | { ok: false; message: string }
> {
  const controller = new AbortController();

  const apiArg = {
    dispatch,
    getState,
    extra: undefined,
    endpoint: "authAction",
    type: "mutation" as const,
    signal: controller.signal,
    abort: () => controller.abort(),
  };

  const result = await baseQueryWithReauth(args, apiArg, {});

  if (result.error) {
    return {
      ok: false,
      message: extractApiErrorMessage(
        result.error,
        "Request failed. Please try again."
      ),
    };
  }

  const response = result.data as ApiResponse<TResponse> | undefined;

  if (!response) {
    return {
      ok: false,
      message: "Empty response received from server.",
    };
  }

  if (!response.success) {
    return {
      ok: false,
      message: response.message || "Request failed. Please try again.",
    };
  }

  return {
    ok: true,
    data: response,
  };
}

export async function loginWithRememberMe(
  dispatch: AppDispatch,
  getState: () => RootState,
  params: LoginWithRememberMeRequestBody
): Promise<AuthActionResult<AuthUser>> {
  const { email, password, rememberMe } = params;
  const body: LoginRequestBody = { email, password };

  const outcome = await sendAuthRequest<LoginApiResponse["payload"]>(
    dispatch,
    getState,
    {
      url: "/admin/auth/login",
      method: "POST",
      body,
    }
  );

  if (!outcome.ok) {
    return {
      ok: false,
      message: outcome.message,
    };
  }

  const { user, tokens } = outcome.data.payload;

  if (!user) {
    return {
      ok: false,
      message: outcome.data.message || "User profile missing in login response.",
    };
  }

  if (
    !tokens?.accessToken ||
    tokens.accessToken === "undefined" ||
    tokens.accessToken === "null"
  ) {
    return {
      ok: false,
      message: "A valid access token was missing from the login response.",
    };
  }

  await setTokenCookies({
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    rememberMe,
  });

  if (rememberMe) {
    await saveLoginDetailsCookie({
      email,
      rememberMe: true,
    });
  } else {
    await clearLoginDetailsCookie();
  }

  // Store only user data in Redux state; tokens remain in cookies
  dispatch(setUser(user));

  return {
    ok: true,
    message: outcome.data.message || "Login successful",
    data: user,
  };
}

export async function loginAction(
  dispatch: AppDispatch,
  getState: () => RootState,
  credentials: LoginRequestBody
): Promise<AuthActionResult<AuthUser>> {
  return loginWithRememberMe(dispatch, getState, {
    ...credentials,
    rememberMe: false,
  });
}

export async function registerAction(
  dispatch: AppDispatch,
  getState: () => RootState,
  payload: RegisterRequestBody
): Promise<AuthActionResult<AuthUser>> {
  const outcome = await sendAuthRequest<RegisterApiResponse["payload"]>(
    dispatch,
    getState,
    {
      url: "/auth/register",
      method: "POST",
      body: payload,
    }
  );

  if (!outcome.ok) {
    return {
      ok: false,
      message: outcome.message,
    };
  }

  if (outcome.data.payload?.tokens?.accessToken) {
    await setTokenCookies({
      accessToken: outcome.data.payload.tokens.accessToken,
      refreshToken: outcome.data.payload.tokens.refreshToken,
    });
  }

  if (outcome.data.payload?.user) {
    dispatch(setUser(outcome.data.payload.user));
  }

  return {
    ok: true,
    message: outcome.data.message || "Registration successful",
    data: outcome.data.payload?.user,
  };
}

export async function forgotPasswordAction(
  dispatch: AppDispatch,
  getState: () => RootState,
  payload: ForgotPasswordRequestBody
): Promise<AuthActionResult<ForgotPasswordResponsePayload>> {
  const outcome = await sendAuthRequest<ForgotPasswordApiResponse["payload"]>(
    dispatch,
    getState,
    {
      url: "/admin/auth/forgot-password",
      method: "POST",
      body: payload,
    }
  );

  if (!outcome.ok) {
    return {
      ok: false,
      message: outcome.message,
    };
  }

  return {
    ok: true,
    message: outcome.data.message || "Password reset code generated",
    data: outcome.data.payload,
  };
}

export async function resetPasswordAction(
  dispatch: AppDispatch,
  getState: () => RootState,
  payload: ResetPasswordRequestBody
): Promise<AuthActionResult<ResetPasswordApiResponse["payload"]>> {
  const outcome = await sendAuthRequest<ResetPasswordApiResponse["payload"]>(
    dispatch,
    getState,
    {
      url: "/admin/auth/reset-password",
      method: "POST",
      body: payload,
    }
  );

  if (!outcome.ok) {
    return {
      ok: false,
      message: outcome.message,
    };
  }

  return {
    ok: true,
    message: outcome.data.message || "Password has been reset successfully",
    data: outcome.data.payload,
  };
}

export async function logoutAction(
  dispatch: AppDispatch,
  getState?: () => RootState
): Promise<AuthActionResult> {
  let message = "Logged out successfully";

  if (getState) {
    const outcome = await sendAuthRequest<null>(dispatch, getState, {
      url: "/auth/logout",
      method: "POST",
    });

    if (outcome.ok && outcome.data.message) {
      message = outcome.data.message;
    }
  }

  await clearTokenCookies();
  dispatch(apiSlice.util.resetApiState());
  dispatch(resetStoreAction());
  await persistor.purge();

  return {
    ok: true,
    message,
  };
}