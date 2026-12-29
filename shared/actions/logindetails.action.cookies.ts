"use server";

import { cookies } from "next/headers";

const LOGIN_DETAILS_COOKIE = "fasco_login_details";
const isProd = process.env.NODE_ENV === "production";

export interface RememberedLoginDetails {
  email: string;
  rememberMe: boolean;
}

export async function saveLoginDetailsCookie(
  details: RememberedLoginDetails
): Promise<void> {
  const cookieStore = await cookies();

  if (!details.rememberMe || !details.email.trim()) {
    cookieStore.delete(LOGIN_DETAILS_COOKIE);
    return;
  }

  cookieStore.set(
    LOGIN_DETAILS_COOKIE,
    JSON.stringify({
      email: details.email.trim(),
      rememberMe: true,
    }),
    {
      httpOnly: true,
      secure: isProd,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    }
  );
}

export async function getLoginDetailsCookie(): Promise<RememberedLoginDetails | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(LOGIN_DETAILS_COOKIE)?.value;

  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<RememberedLoginDetails>;
    if (typeof parsed.email === "string" && parsed.email.length > 0) {
      return {
        email: parsed.email,
        rememberMe: Boolean(parsed.rememberMe),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function clearLoginDetailsCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(LOGIN_DETAILS_COOKIE);
}