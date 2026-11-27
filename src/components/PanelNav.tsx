"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

const links = [
  { href: "/panel", key: "profile" as const },
  { href: "/panel/menu", key: "menu" as const },
  { href: "/panel/subscription", key: "subscription" as const },
];

export function PanelNav() {
  const t = useTranslations("panel");
  const pathname = usePathname();

  return (
    <nav className="mb-6 flex flex-wrap gap-2">
      {links.map((link) => {
        const active = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`rounded-full px-4 py-2 text-sm font-bold ${
              active
                ? "bg-accent-blue text-[#12324a]"
                : "border border-card-border bg-card hover:bg-accent-pink-soft"
            }`}
          >
            {t(link.key)}
          </Link>
        );
      })}
    </nav>
  );
}
