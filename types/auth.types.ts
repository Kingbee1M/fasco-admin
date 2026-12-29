import type { AuthUser } from "@/shared/store/authSlice";
import type { ApiResponse } from "@/types/api.types";

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthSessionPayload {
  user: AuthUser;
  tokens: AuthTokens;
}

// Register
export interface RegisterRequestBody {
  firstName: string;
  lastName: string;
  middleName?: string | null;
  email: string;
  password: string;
  phoneNumber: string;
}

export type RegisterResponsePayload = AuthSessionPayload;
export type RegisterApiResponse = ApiResponse<RegisterResponsePayload>;

// Login
export interface LoginRequestBody {
  email: string;
  password: string;
}

export interface LoginWithRememberMeRequestBody extends LoginRequestBody {
  rememberMe: boolean;
}

export type LoginResponsePayload = AuthSessionPayload;
export type LoginApiResponse = ApiResponse<LoginResponsePayload>;

// Forgot Password
export interface ForgotPasswordRequestBody {
  email: string;
}

export interface ForgotPasswordResponsePayload {
  email: string;
  resetCode: string;
  expiresInMinutes: number;
}

export type ForgotPasswordApiResponse = ApiResponse<ForgotPasswordResponsePayload>;

// Reset Password
export interface ResetPasswordRequestBody {
  token: string;
  newPassword: string;
}

export type ResetPasswordResponsePayload = null;
export type ResetPasswordApiResponse = ApiResponse<ResetPasswordResponsePayload>;