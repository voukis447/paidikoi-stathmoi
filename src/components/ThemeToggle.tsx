"use client";

import { useTranslations } from "next-intl";
import { useTheme } from "@/components/ThemeProvider";

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const t = useTranslations("theme");

  return (
    <button
      type="button"
      onClick={toggle}
      className="focus-ring rounded-full border border-card-border bg-card/70 px-3 py-1.5 text-sm font-semibold text-foreground"
      aria-label={theme === "light" ? t("dark") : t("light")}
    >
      {theme === "light" ? "☾" : "☀"}
    </button>
  );
}
