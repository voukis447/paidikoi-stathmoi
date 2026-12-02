"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export function Footer() {
  const t = useTranslations("footer");
  const nav = useTranslations("nav");
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-card-border bg-card/50">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-muted sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p>{t("rights", { year })}</p>
          <div className="flex flex-wrap gap-4">
            <Link href="/terms" className="hover:text-foreground hover:underline">
              {t("terms")}
            </Link>
            <Link
              href="/terms#privacy"
              className="hover:text-foreground hover:underline"
            >
              {t("privacy")}
            </Link>
            <Link
              href="/pricing"
              className="hover:text-foreground hover:underline sm:hidden"
            >
              {nav("pricing")}
            </Link>
          </div>
        </div>
        <p className="text-xs">{t("operator")}</p>
      </div>
    </footer>
  );
}
