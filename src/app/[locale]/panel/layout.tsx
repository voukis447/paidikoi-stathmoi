import { getTranslations, setRequestLocale } from "next-intl/server";
import { PanelNav } from "@/components/PanelNav";
import { LogoutButton } from "@/components/LogoutButton";

export default async function PanelLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("panel");

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold">{t("title")}</h1>
        <LogoutButton />
      </div>
      <PanelNav />
      {children}
    </div>
  );
}
