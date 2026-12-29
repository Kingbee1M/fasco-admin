"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useDispatch } from "react-redux";
import AuthScreen from "./auth-screen";
import { loginWithRememberMe } from "@/shared/actions/auth.actions";
import { store, type AppDispatch } from "@/shared/store/store";

function getPostLoginPath(): string {
  const params = new URLSearchParams(window.location.search);
  const callbackUrl = params.get("callbackUrl") ?? params.get("callbackurl");
  if (!callbackUrl) return "/";

  try {
    const destination = new URL(callbackUrl, window.location.origin);
    if (destination.origin !== window.location.origin || !callbackUrl.startsWith("/")) return "/";
    return `${destination.pathname}${destination.search}${destination.hash}`;
  } catch {
    return "/";
  }
}

export default function LoginPage() {
  const dispatch = useDispatch<AppDispatch>();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const email = formData.get("email");
    const password = formData.get("password");

    if (typeof email !== "string" || typeof password !== "string") {
      setError("Enter your email address and password.");
      setIsSubmitting(false);
      return;
    }

    try {
      const result = await loginWithRememberMe(dispatch, () => store.getState(), {
        email,
        password,
        rememberMe: formData.get("rememberMe") === "on",
      });

      if (!result.ok) {
        setError(result.message);
        return;
      }

      // A full navigation ensures the request to the protected route includes
      // the HttpOnly cookies written by the completed Server Action.
      window.location.replace(getPostLoginPath());
    } catch (loginError) {
      console.error("[login] Authentication request failed.", loginError);
      setError("Unable to sign in. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthScreen
      error={error}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit}
    />
  );
}
