"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";

export function LanguageSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  function switchTo(next: "el" | "en") {
    if (next === locale) return;
    router.replace(pathname, { locale: next });
  }

  return (
    <div
      className="inline-flex items-center rounded-full border border-card-border bg-card/70 p-0.5 text-sm font-bold"
      role="group"
      aria-label="Language"
    >
      <button
        type="button"
        onClick={() => switchTo("el")}
        className={`rounded-full px-2.5 py-1 transition ${
          locale === "el"
            ? "bg-accent-blue text-accent-blue-deep"
            : "text-muted hover:text-foreground"
        }`}
      >
        EL
      </button>
      <button
        type="button"
        onClick={() => switchTo("en")}
        className={`rounded-full px-2.5 py-1 transition ${
          locale === "en"
            ? "bg-accent-pink text-accent-pink-deep"
            : "text-muted hover:text-foreground"
        }`}
      >
        EN
      </button>
    </div>
  );
}
