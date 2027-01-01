"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, ShieldCheck } from "lucide-react";
import { requestPasswordReset, signIn } from "../app/admin/actions";

export function AdminLoginForm({
  configured,
  error,
  resetSent,
}: {
  configured: boolean;
  error?: string;
  resetSent?: boolean;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState<"login" | "forgot">("login");

  const errorText =
    error === "rate"
      ? "Too many login attempts. Please wait 15 minutes and try again."
      : error === "reset"
        ? "Please enter a valid administrator email address."
        : error === "login"
          ? "Sign-in was unsuccessful. Verify your credentials and authorization."
          : "";

  return (
    <div className="ds-admin-auth-wrap">
      <div className="ds-admin-auth-card">
        <div className="ds-admin-auth-head">
          <span className="ds-admin-shield" aria-hidden="true">
            {mode === "login" ? <Lock size={20} /> : <KeyRound size={20} />}
          </span>
          <p className="eyebrow ds-eyebrow-champagne">DEV SATYA · RESTRICTED ACCESS</p>
          <h1>{mode === "login" ? "Administrator Sign In" : "Password Recovery"}</h1>
          <p className="ds-admin-auth-sub">
            {mode === "login"
              ? "Authorized team representatives only. Public registration is disabled."
              : "Enter your authorized administrator email to receive a password recovery link."}
          </p>
        </div>

        {!configured && (
          <div className="ds-admin-alert" role="status">
            <ShieldCheck size={16} />
            <span>
              Admin allowlist pending: configure <code>ADMIN_USER_IDS</code> in <code>.env.local</code> after creating the Supabase Auth accounts.
            </span>
          </div>
        )}

        {errorText && (
          <p className="ds-cfg-error" role="alert">
            {errorText}
          </p>
        )}

        {resetSent && mode === "login" && (
          <p className="ds-admin-success" role="status">
            If that email is registered as an administrator, a recovery link has been sent.
          </p>
        )}

        {mode === "login" ? (
          <form action={signIn} className="ds-admin-form">
            <label>
              Email Address
              <input
                name="email"
                type="email"
                autoComplete="username"
                placeholder="admin@example.com"
                required
              />
            </label>

            <label>
              Password
              <div className="ds-admin-pw-wrap">
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  className="ds-admin-pw-toggle"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>

            <button type="submit" className="button ds-btn-gold ds-admin-submit" disabled={!configured}>
              Sign In
            </button>

            <div className="ds-admin-auth-links">
              <button type="button" className="ds-admin-text-btn" onClick={() => setMode("forgot")}>
                Forgot password?
              </button>
              <Link href="/" className="ds-admin-text-btn">
                <ArrowLeft size={14} /> Back to website
              </Link>
            </div>
          </form>
        ) : (
          <form action={requestPasswordReset} className="ds-admin-form">
            <label>
              Authorized Email Address
              <input
                name="email"
                type="email"
                autoComplete="email"
                placeholder="admin@example.com"
                required
              />
            </label>

            <button type="submit" className="button ds-btn-gold ds-admin-submit">
              Send Recovery Link
            </button>

            <div className="ds-admin-auth-links">
              <button type="button" className="ds-admin-text-btn" onClick={() => setMode("login")}>
                <ArrowLeft size={14} /> Back to sign in
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
