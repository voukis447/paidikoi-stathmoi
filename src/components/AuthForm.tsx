"use client";

import { FormEvent, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { createClient, hasSupabaseConfig } from "@/lib/supabase/client";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const t = useTranslations("auth");
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const configured = hasSupabaseConfig();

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
    const centreName = String(form.get("centreName") || "");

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
              centre_name: centreName,
              accepted_terms_at: new Date().toISOString(),
            },
          },
        });
        if (signUpError) throw signUpError;

        if (data.user) {
          await supabase.from("centres").insert({
            owner_id: data.user.id,
            name: centreName || "New centre",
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
            className="focus-ring mt-1 w-full rounded-xl border border-input-border bg-input-bg px-3 py-2.5"
          />
        </label>
      )}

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
        type="submit"
        disabled={loading || (mode === "register" && !acceptedTerms)}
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
