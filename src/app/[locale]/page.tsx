import { getTranslations, setRequestLocale } from "next-intl/server";
import { CentreDirectory } from "@/components/CentreDirectory";
import { fetchPublicCentres } from "@/lib/data";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const centres = await fetchPublicCentres();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <section className="fade-in mb-10 max-w-3xl">
        <p className="font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl md:text-6xl">
          {t("brand")}
        </p>
        <h1 className="mt-3 text-lg font-medium text-ink sm:text-xl">
          {t("headline")}
        </h1>
        <p className="mt-2 max-w-2xl text-ink-muted">{t("sub")}</p>
      </section>

      <CentreDirectory centres={centres} />
    </div>
  );
}
