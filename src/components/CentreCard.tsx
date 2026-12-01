"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Centre } from "@/types";
import { FoodModal } from "@/components/FoodModal";
import { ContactForm } from "@/components/ContactForm";

interface Props {
  centre: Centre;
  index: number;
}

export function CentreCard({ centre, index }: Props) {
  const t = useTranslations("card");
  const cities = useTranslations("cities");
  const locale = useLocale();
  const [foodOpen, setFoodOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const available = centre.free_spots > 0;
  const stripe = index % 2 === 0 ? "centre-card-blue" : "centre-card-pink";
  const age = locale === "el" ? centre.age_group_el : centre.age_group_en;

  return (
    <>
      <article
        className={`centre-card fade-in rounded-2xl p-4 sm:p-5 ${stripe}`}
        style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold">{centre.name}</h2>
            <p className="mt-1 text-sm font-semibold text-muted">
              {cities(centre.city)}
            </p>
          </div>
          <p className="font-display text-2xl font-semibold text-accent-blue-deep dark:text-accent-blue">
            {centre.price_monthly}
            <span className="ml-1 text-sm font-medium text-ink-muted">
              {t("perMonth")}
            </span>
          </p>
        </div>

        <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-bold text-muted">{t("age")}</dt>
            <dd>{age}</dd>
          </div>
          <div>
            <dt className="font-bold text-muted">{t("hours")}</dt>
            <dd>{centre.hours}</dd>
          </div>
        </dl>

        <div className="mt-4 flex items-center gap-2.5 text-sm font-semibold">
          <span
            className={`spots-dot ${available ? "spots-available" : "spots-full"}`}
            aria-hidden
          />
          <span>
            {available
              ? t("spotsAvailable", { count: centre.free_spots })
              : t("spotsFull")}
          </span>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            className="btn-secondary focus-ring rounded-full px-4 py-2 text-sm"
            onClick={() => setFoodOpen(true)}
          >
            {t("food")}
          </button>
          <button
            type="button"
            className="btn-primary focus-ring rounded-full px-4 py-2 text-sm"
            onClick={() => setContactOpen(true)}
          >
            {t("contact")}
          </button>
          <a
            href={`tel:${centre.phone}`}
            className="focus-ring rounded-full border border-card-border px-4 py-2 text-sm font-bold hover:bg-accent-blue-soft"
          >
            {t("phone")}
          </a>
          <a
            href={`mailto:${centre.email}`}
            className="focus-ring rounded-full border border-card-border px-4 py-2 text-sm font-bold hover:bg-accent-pink-soft"
          >
            {t("email")}
          </a>
        </div>
      </article>

      {foodOpen && (
        <FoodModal centre={centre} onClose={() => setFoodOpen(false)} />
      )}
      {contactOpen && (
        <ContactForm centre={centre} onClose={() => setContactOpen(false)} />
      )}
    </>
  );
}
