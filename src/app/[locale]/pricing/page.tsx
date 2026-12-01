import { getTranslations, setRequestLocale } from "next-intl/server";
import { PricingActions } from "@/components/PricingActions";

export default async function PricingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pricing");
  const features = t.raw("features") as string[];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">
          {t("title")}
        </h1>
        <p className="mt-3 text-muted">{t("subtitle")}</p>
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <article className="centre-card centre-card-blue rounded-3xl p-6">
          <h2 className="font-display text-2xl font-bold">{t("monthly")}</h2>
          <p className="mt-3 font-display text-3xl font-bold">
            {t("monthlyPrice")}
          </p>
          <p className="mt-3 text-sm font-semibold text-available">
            {t("trial")}
          </p>
          <p className="mt-1 text-sm text-muted">{t("trialDetail")}</p>
          <PricingActions interval="month" label={t("cta")} />
        </article>

        <article className="centre-card centre-card-pink relative overflow-hidden rounded-3xl p-6">
          <span className="absolute right-4 top-4 rounded-full bg-accent-pink px-3 py-1 text-xs font-bold text-accent-pink-deep">
            {t("saveBadge")}
          </span>
          <h2 className="font-display text-2xl font-bold">{t("yearly")}</h2>
          <p className="mt-3 font-display text-3xl font-bold">
            {t("yearlyPrice")}
          </p>
          <p className="mt-3 text-sm font-semibold text-available">
            {t("trial")}
          </p>
          <p className="mt-1 text-sm text-muted">{t("saveDetail")}</p>
          <PricingActions interval="year" label={t("cta")} />
        </article>
      </div>

      <section className="mt-10 rounded-2xl border border-card-border bg-card/80 p-6">
        <h2 className="font-display text-xl font-bold">{t("featuresTitle")}</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {features.map((item) => (
            <li key={item} className="flex items-start gap-2 text-sm">
              <span className="mt-1 size-2 rounded-full bg-accent-blue" />
              {item}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
