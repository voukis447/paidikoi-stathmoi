"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";

export function Header() {
  const t = useTranslations("nav");
  const brand = useTranslations("home");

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
          <Link
            href="/login"
            className="hidden text-sm font-semibold text-[#2a455c] hover:underline dark:text-[#f0e4ec] md:inline"
          >
            {t("login")}
          </Link>
          <ThemeToggle />
          <LanguageSwitcher />
        </nav>
      </div>
    </header>
  );
}
