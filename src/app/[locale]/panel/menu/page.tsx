import { setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { MenuEditor } from "@/components/MenuEditor";
import { getPanelData } from "@/lib/panel-data";

export default async function MenuPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const data = await getPanelData();
  if (!data) {
    return redirect({ href: "/login", locale });
  }

  return <MenuEditor centre={data.centre} />;
}
