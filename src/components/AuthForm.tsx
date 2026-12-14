"use client";

import { FormEvent, useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { createClient, hasSupabaseConfig } from "@/lib/supabase/client";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const t = useTranslations("auth");
  const locale = useLocale();
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [centreName, setCentreName] = useState("");
  const configured = hasSupabaseConfig();

  useEffect(() => {
    const fromQuery = new URLSearchParams(window.location.search).get("error");
    if (fromQuery) setError(fromQuery);
  }, []);

  async function startGoogle() {
    if (!configured) {
      setError(
        "Supabase is not configured. Connect Marketplace Supabase (or set NEXT_PUBLIC_SUPABASE_URL + anon/publishable key).",
      );
      return;
    }
    if (mode === "register" && !acceptedTerms) {
      setError(t("acceptTermsRequired"));
      return;
    }

    setGoogleLoading(true);
    setError("");
    try {
      const supabase = createClient();
      const appUrl =
        process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
        window.location.origin;
      const next = `/${locale}/panel`;
      const redirect = new URL("/auth/callback", appUrl);
      redirect.searchParams.set("next", next);
      if (mode === "register" && centreName.trim()) {
        redirect.searchParams.set("centreName", centreName.trim());
      }

      const { error: oauthErrorResult } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: redirect.toString(),
          queryParams: {
            access_type: "offline",
            prompt: "select_account",
          },
        },
      });
      if (oauthErrorResult) throw oauthErrorResult;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in failed");
      setGoogleLoading(false);
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!configured) {
      setError(
        "Supabase is not configured. Connect Marketplace Supabase (or set NEXT_PUBLIC_SUPABASE_URL + anon/publishable key).",
      );
      return;
    }

    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") || "");
    const password = String(form.get("password") || "");
    const name = String(form.get("centreName") || centreName || "");

    if (mode === "register" && !acceptedTerms) {
      setError(t("acceptTermsRequired"));
      return;
    }

    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      if (mode === "register") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              centre_name: name,
              accepted_terms_at: new Date().toISOString(),
            },
          },
        });
        if (signUpError) throw signUpError;

        if (data.user) {
          await supabase.from("centres").insert({
            owner_id: data.user.id,
            name: name || "New centre",
            city: "nicosia",
            age_group_el: "6 μηνών - 5 ετών",
            age_group_en: "6 months - 5 years",
            hours: "08:00 - 16:00",
            price_monthly: 300,
            free_spots: 0,
            phone: "",
            email,
            food_source: "cooked_on_site",
          });
          // Soft-fail owner email — never block signup UX.
          void fetch("/api/notify/registration", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              centreName: name || "New centre",
              email,
              source: "email_register",
            }),
          }).catch(() => {});
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
      }

      router.push("/panel");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Auth failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      method="post"
      onSubmit={onSubmit}
      autoComplete="on"
      className="mx-auto w-full max-w-md space-y-4 rounded-3xl border border-card-border bg-card p-6 shadow-[var(--shadow)]"
    >
      <h1 className="font-display text-2xl font-bold">
        {mode === "login" ? t("loginTitle") : t("registerTitle")}
      </h1>

      {!configured && (
        <p className="rounded-xl bg-warning/15 px-3 py-2 text-sm">
          Demo mode: configure Supabase env vars to enable authentication.
        </p>
      )}

      {mode === "register" && (
        <label className="block text-sm font-semibold">
          {t("centreName")}
          <input
            name="centreName"
            autoComplete="organization"
            required
            value={centreName}
            onChange={(e) => setCentreName(e.target.value)}
            className="focus-ring mt-1 w-full rounded-xl border border-input-border bg-input-bg px-3 py-2.5"
          />
        </label>
      )}

      {mode === "register" && (
        <label className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            className="mt-1"
            checked={acceptedTerms}
            onChange={(e) => {
              setAcceptedTerms(e.target.checked);
              setError("");
            }}
            required
          />
          <span>
            {t("acceptTerms")}{" "}
            <Link href="/terms" className="font-bold underline">
              {t("termsLink")}
            </Link>
          </span>
        </label>
      )}

      <button
        type="button"
        onClick={startGoogle}
        disabled={
          googleLoading || loading || (mode === "register" && !acceptedTerms)
        }
        className="focus-ring flex w-full items-center justify-center gap-2 rounded-full border border-card-border bg-background px-4 py-3 text-sm font-semibold disabled:opacity-60"
      >
        <GoogleMark />
        {googleLoading ? "…" : t("googleContinue")}
      </button>

      <p className="text-center text-xs font-semibold uppercase tracking-wide text-muted">
        {t("orEmail")}
      </p>

      <label className="block text-sm font-semibold">
        {t("email")}
        <input
          name="email"
          type="email"
          autoComplete="username"
          required
          className="focus-ring mt-1 w-full rounded-xl border border-input-border bg-input-bg px-3 py-2.5"
        />
      </label>

      <label className="block text-sm font-semibold">
        {t("password")}
        <input
          name="password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          required
          minLength={8}
          className="focus-ring mt-1 w-full rounded-xl border border-input-border bg-input-bg px-3 py-2.5"
        />
      </label>

      <button
        type="submit"
        disabled={loading || googleLoading || (mode === "register" && !acceptedTerms)}
        className="btn-primary focus-ring w-full rounded-full px-4 py-3 disabled:opacity-60"
      >
        {mode === "login" ? t("login") : t("register")}
      </button>

      {error && <p className="text-sm font-semibold text-full">{error}</p>}

      <p className="text-sm text-muted">
        {mode === "login" ? t("noAccount") : t("hasAccount")}{" "}
        <Link
          href={mode === "login" ? "/register" : "/login"}
          className="font-bold text-foreground underline"
        >
          {mode === "login" ? t("register") : t("login")}
        </Link>
      </p>
    </form>
  );
}

function GoogleMark() {
  return (
    <svg aria-hidden width="18" height="18" viewBox="0 0 48 48">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34.2 6.1 29.4 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.5-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.6 16 19 13 24 13c3 0 5.8 1.1 7.9 3l5.7-5.7C34.2 6.1 29.4 4 24 4 16.1 4 9.2 8.5 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 10-2 13.5-5.2l-6.2-5.2C29.3 35.3 26.8 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.1 39.5 16 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.3 4.1-4.1 5.5l.1.1 6.2 5.2C39.2 37.1 44 32 44 24c0-1.3-.1-2.5-.4-3.5z"
      />
    </svg>
  );
}
