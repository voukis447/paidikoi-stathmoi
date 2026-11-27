import { setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { ProfileEditor } from "@/components/ProfileEditor";
import { getPanelData } from "@/lib/panel-data";

export default async function PanelPage({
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

  return (
    <div className="space-y-4">
      {data.demo && (
        <p className="rounded-xl bg-accent-blue-soft px-3 py-2 text-sm">
          Demo panel preview (no Supabase session). Connect keys to use real
          data.
        </p>
      )}
      <ProfileEditor centre={data.centre} />
    </div>
  );
}
