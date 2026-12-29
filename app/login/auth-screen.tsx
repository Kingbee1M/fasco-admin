"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";

interface AuthScreenProps {
  onSubmit: (event: FormEvent<HTMLFormElement>) => void | Promise<void>;
  error?: string | null;
  isSubmitting?: boolean;
}

export default function AuthScreen({
  onSubmit,
  error,
  isSubmitting = false,
}: AuthScreenProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <main className="auth-screen">
      <div className="auth-image">
        <div className="auth-brand">
          <span className="brand-mark">s.</span>
          <span className="brand-name">
            s fashion<span>ADMIN STUDIO</span>
          </span>
        </div>
        <div className="auth-image-copy">
          <span>THE EVERYDAY EDIT</span>
          <h2>
            Made for the
            <br />
            way you feel.
          </h2>
          <p>Thoughtful pieces. Beautifully considered.</p>
        </div>
        <span className="auth-image-credit">
          SPRING / SUMMER 2025 · NEW YORK
        </span>
      </div>
      <div className="auth-main">
        <div className="auth-inner">
          <div className="auth-eyebrow">S FASHION SHOP · ADMIN</div>
          <h1>Welcome back</h1>
          <p className="auth-subtitle">
            Sign in to your workspace and pick up where you left off.
          </p>
          <form className="auth-form" onSubmit={onSubmit}>
            <label className="field-label">
              Email address
              <input
                autoComplete="email"
                name="email"
                placeholder="you@yourstore.com"
                required
                type="email"
              />
            </label>
            <label className="field-label">
              Password
              <div style={{ position: "relative" }}>
                <input
                  autoComplete="current-password"
                  name="password"
                  placeholder="Enter your password"
                  required
                  style={{ paddingRight: "40px" }}
                  type={showPassword ? "text" : "password"}
                />
                <button
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((isVisible) => !isVisible)}
                  style={{
                    alignItems: "center",
                    background: "transparent",
                    border: 0,
                    color: "#77756e",
                    display: "flex",
                    height: "36px",
                    justifyContent: "center",
                    padding: 0,
                    position: "absolute",
                    right: "10px",
                    top: "3px",
                    width: "24px",
                  }}
                  type="button"
                >
                  <svg
                    aria-hidden="true"
                    fill="none"
                    height="18"
                    viewBox="0 0 24 24"
                    width="18"
                  >
                    <path
                      d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.7"
                    />
                    <circle
                      cx="12"
                      cy="12"
                      r="3"
                      stroke="currentColor"
                      strokeWidth="1.7"
                    />
                    {!showPassword && (
                      <path
                        d="m3 3 18 18"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeWidth="1.7"
                      />
                    )}
                  </svg>
                </button>
              </div>
            </label>
            <div className="auth-options">
              <label>
                <input name="rememberMe" type="checkbox" />
                Remember me
              </label>
              <Link href="/forgot-password">Forgot password?</Link>
            </div>
            {error && (
              <p role="alert" style={{ color: "#b42318", fontSize: "10px" }}>
                {error}
              </p>
            )}
            <button
              className="button button-dark auth-submit"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? "Signing in..." : "Sign in →"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
