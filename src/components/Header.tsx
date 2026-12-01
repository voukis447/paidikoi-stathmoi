"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LogoutButton } from "@/components/LogoutButton";
import { createClient, hasSupabaseConfig } from "@/lib/supabase/client";

export function Header() {
  const t = useTranslations("nav");
  const brand = useTranslations("home");
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    if (!hasSupabaseConfig()) return;
    const supabase = createClient();
    let cancelled = false;

    supabase.auth.getSession().then(({ data }) => {
      if (!cancelled) setSignedIn(Boolean(data.session));
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session));
    });

    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  return (
    <header className="site-header sticky top-0 z-40 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="group min-w-0">
          <span className="font-display block truncate text-lg font-bold text-[#1f3b52] dark:text-[#f3e9f0] sm:text-xl">
            {brand("brand")}
          </span>
        </Link>

        <nav className="flex flex-shrink-0 items-center gap-2 sm:gap-3">
          <Link
            href="/pricing"
            className="hidden text-sm font-semibold text-[#2a455c] hover:underline dark:text-[#f0e4ec] sm:inline"
          >
            {t("pricing")}
          </Link>
          {signedIn ? (
            <>
              <Link
                href="/panel"
                className="hidden text-sm font-semibold text-[#2a455c] hover:underline dark:text-[#f0e4ec] md:inline"
              >
                {t("panel")}
              </Link>
              <LogoutButton />
            </>
          ) : (
            <Link
              href="/login"
              className="text-sm font-semibold text-[#2a455c] hover:underline dark:text-[#f0e4ec]"
            >
              {t("login")}
            </Link>
          )}
          <ThemeToggle />
          <LanguageSwitcher />
        </nav>
      </div>
    </header>
  );
}
