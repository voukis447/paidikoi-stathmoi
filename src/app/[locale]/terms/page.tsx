import { getTranslations, setRequestLocale } from "next-intl/server";

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("terms");
  const gdpr = await getTranslations("gdpr");
  const isEl = locale === "el";

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold">{t("title")}</h1>
      <p className="mt-2 text-sm text-muted">{t("updated")}</p>

      <div className="prose-custom mt-8 space-y-6 text-[15px] leading-relaxed text-foreground/90">
        {isEl ? (
          <>
            <section>
              <h2 className="font-display text-xl font-bold">1. Αντικείμενο</h2>
              <p className="mt-2">
                Η πλατφόρμα «Παιδικοί Σταθμοί Κύπρου» παρέχει δημόσιο κατάλογο
                παιδικών σταθμών στην Κύπρο. Οι γονείς μπορούν να δουν τιμή,
                ελεύθερες θέσεις και πληροφορίες φαγητού, και να επικοινωνήσουν
                απευθείας με τον σταθμό. Οι σταθμοί εμφανίζονται κατόπιν
                συνδρομής.
              </p>
            </section>
            <section>
              <h2 className="font-display text-xl font-bold">
                2. Ρόλοι χρηστών
              </h2>
              <p className="mt-2">
                Οι γονείς χρησιμοποιούν την πλατφόρμα χωρίς λογαριασμό. Οι
                σταθμοί δημιουργούν λογαριασμό, διαχειρίζονται το προφίλ τους και
                πληρώνουν συνδρομή μέσω Stripe.
              </p>
            </section>
            <section>
              <h2 className="font-display text-xl font-bold">
                3. Συνδρομές σταθμών
              </h2>
              <p className="mt-2">
                Διατίθεται μηνιαία συνδρομή 14,90€, με 14 ημέρες δωρεάν δοκιμή.
                Χωρίς ενεργή συνδρομή ή δοκιμή ο σταθμός δεν εμφανίζεται στη
                δημόσια λίστα. Η διαχείριση πληρωμών γίνεται μέσω Stripe Customer
                Portal.
              </p>
            </section>
            <section>
              <h2 className="font-display text-xl font-bold">
                4. Περιεχόμενο σταθμών
              </h2>
              <p className="mt-2">
                Κάθε σταθμός είναι υπεύθυνος για την ακρίβεια των στοιχείων που
                δημοσιεύει (τιμή, θέσεις, μενού, επικοινωνία). Η πλατφόρμα δεν
                εγγυάται διαθεσιμότητα θέσης ούτε αποτελεί μέρος της σύμβασης
                μεταξύ γονέα και σταθμού.
              </p>
            </section>
            <section>
              <h2 className="font-display text-xl font-bold">
                5. Διαγραφή λογαριασμού
              </h2>
              <p className="mt-2">
                Ο σταθμός μπορεί να διαγράψει οριστικά τον λογαριασμό του από το
                πάνελ. Η συνδρομή ακυρώνεται στο Stripe και διαγράφονται τα
                δεδομένα του σταθμού.
              </p>
            </section>
            <section>
              <h2 className="font-display text-xl font-bold">
                6. Δημόσια καταχώρηση
              </h2>
              <p className="mt-2">{gdpr("publication")}</p>
            </section>
            <section>
              <h2 className="font-display text-xl font-bold">7. Υπεύθυνος</h2>
              <p className="mt-2">{gdpr("controller")}</p>
            </section>
          </>
        ) : (
          <>
            <section>
              <h2 className="font-display text-xl font-bold">1. Purpose</h2>
              <p className="mt-2">
                “Cyprus Daycare Centres” is a public directory of daycare centres
                in Cyprus. Parents can view price, free spots and meal
                information, and contact a centre directly. Centres appear after
                subscribing.
              </p>
            </section>
            <section>
              <h2 className="font-display text-xl font-bold">2. User roles</h2>
              <p className="mt-2">
                Parents use the platform without an account. Centres create an
                account, manage their profile and pay via Stripe.
              </p>
            </section>
            <section>
              <h2 className="font-display text-xl font-bold">
                3. Centre subscriptions
              </h2>
              <p className="mt-2">
                A monthly subscription of €14.90 is available, with a 14-day free
                trial. Without an active subscription or trial, a centre is hidden
                from the public list. Billing is managed through the Stripe
                Customer Portal.
              </p>
            </section>
            <section>
              <h2 className="font-display text-xl font-bold">
                4. Centre content
              </h2>
              <p className="mt-2">
                Each centre is responsible for the accuracy of published details
                (price, spots, menus, contact). The platform does not guarantee
                availability and is not a party to any agreement between parent
                and centre.
              </p>
            </section>
            <section>
              <h2 className="font-display text-xl font-bold">
                5. Account deletion
              </h2>
              <p className="mt-2">
                A centre may permanently delete its account from the panel. The
                Stripe subscription is canceled and centre data is erased.
              </p>
            </section>
            <section>
              <h2 className="font-display text-xl font-bold">
                6. Public listing
              </h2>
              <p className="mt-2">{gdpr("publication")}</p>
            </section>
            <section>
              <h2 className="font-display text-xl font-bold">7. Operator</h2>
              <p className="mt-2">{gdpr("controller")}</p>
            </section>
          </>
        )}

        <section id="privacy" className="rounded-2xl border border-card-border bg-card p-5">
          <h2 className="font-display text-xl font-bold">{gdpr("title")}</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>{gdpr("controller")}</li>
            <li>{gdpr("noChildData")}</li>
            <li>{gdpr("parentCentreOnly")}</li>
            <li>{gdpr("messages")}</li>
            <li>{gdpr("cookies")}</li>
            <li>{gdpr("publication")}</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
