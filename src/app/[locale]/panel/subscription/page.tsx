import { setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { SubscriptionPanel } from "@/components/SubscriptionPanel";
import { getPanelData } from "@/lib/panel-data";

export default async function SubscriptionPage({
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
    <SubscriptionPanel
      status={data.status}
      nextBillingDate={data.nextBillingDate}
      planInterval={data.planInterval}
    />
  );
}
