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
                Διατίθεται μηνιαία συνδρομή 14,90€. Προσφορά έναρξης: οι πρώτοι
                10 σταθμοί παίρνουν 2 μήνες δωρεάν· μετά ισχύει 14ήμερη δωρεάν
                δοκιμή. Χωρίς ενεργή συνδρομή ή δοκιμή ο σταθμός δεν εμφανίζεται
                στη δημόσια λίστα. Η διαχείριση πληρωμών γίνεται μέσω Stripe
                Customer Portal.
              </p>
            </section>
            <section>
              <h2 className="font-display text-xl font-bold">
                4. Ακύρωση, υπαναχώρηση και επιστροφές
              </h2>
              <p className="mt-2">
                Μπορείτε να ακυρώσετε τη συνδρομή ανά πάσα στιγμή από το Stripe
                Customer Portal στο πάνελ του σταθμού. Η ακύρωση σταματά τις
                μελλοντικές χρεώσεις· η πρόσβαση/εμφάνιση στη δημόσια λίστα
                συνεχίζεται μέχρι το τέλος της ήδη πληρωμένης περιόδου (ή της
                δοκιμής). Κατά τη δωρεάν δοκιμή δεν υπάρχει χρέωση· αν
                ακυρώσετε πριν τη λήξη της δοκιμής, δεν θα χρεωθείτε.
              </p>
              <p className="mt-2">
                Αν είστε καταναλωτής στην ΕΕ/Κύπρο, έχετε δικαίωμα υπαναχώρησης
                εντός 14 ημερών από τη σύναψη της σύμβασης συνδρομής, με πλήρη
                επιστροφή χρημάτων για πληρωμές που έγιναν εντός αυτού του
                διαστήματος, σύμφωνα με την ενωσιακή και κυπριακή νομοθεσία
                προστασίας καταναλωτή. Για άσκηση του δικαιώματος, ακυρώστε από
                το Customer Portal ή επικοινωνήστε στο email που αναφέρεται στην
                ενότητα Υπεύθυνος / απορρήτου. Μετά την έναρξη παροχής της
                υπηρεσίας κατόπιν ρητής συγκατάθεσης και παραίτησης από το
                δικαίωμα υπαναχώρησης για άμεση ψηφιακή υπηρεσία, ενδέχεται να
                ισχύουν οι σχετικές εξαιρέσεις του νόμου· διαφορετικά, το
                14ήμερο δικαίωμα παραμένει. Επιστροφές διεκπεραιώνονται μέσω
                Stripe στον ίδιο τρόπο πληρωμής, συνήθως εντός 14 ημερών από το
                αίτημα.
              </p>
            </section>
            <section>
              <h2 className="font-display text-xl font-bold">
                5. Περιεχόμενο σταθμών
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
                6. Διαγραφή λογαριασμού
              </h2>
              <p className="mt-2">
                Ο σταθμός μπορεί να διαγράψει οριστικά τον λογαριασμό του από το
                πάνελ. Η συνδρομή ακυρώνεται στο Stripe και διαγράφονται τα
                δεδομένα του σταθμού.
              </p>
            </section>
            <section>
              <h2 className="font-display text-xl font-bold">
                7. Δημόσια καταχώρηση
              </h2>
              <p className="mt-2">{gdpr("publication")}</p>
            </section>
            <section>
              <h2 className="font-display text-xl font-bold">8. Υπεύθυνος</h2>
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
                A monthly subscription of €14.90 is available. Launch offer: the
                first 10 centres get 2 months free; afterwards new subscriptions
                include a 14-day free trial. Without an active subscription or
                trial, a centre is hidden from the public list. Billing is
                managed through the Stripe Customer Portal.
              </p>
            </section>
            <section>
              <h2 className="font-display text-xl font-bold">
                4. Cancellation, withdrawal and refunds
              </h2>
              <p className="mt-2">
                You may cancel your subscription at any time from the Stripe
                Customer Portal in the centre panel. Cancellation stops future
                charges; public listing continues until the end of the already
                paid period (or the trial). During the free trial there is no
                charge; if you cancel before the trial ends, you will not be
                billed.
              </p>
              <p className="mt-2">
                If you are a consumer in the EU/Cyprus, you have a right of
                withdrawal within 14 days of concluding the subscription
                contract, with a full refund of payments made in that period,
                under EU and Cypriot consumer protection law. To exercise this
                right, cancel via the Customer Portal or contact the email in
                the Operator / privacy section. After service has begun with
                your express consent and waiver of withdrawal for immediate
                digital service, the statutory exceptions may apply; otherwise
                the 14-day right remains. Refunds are processed via Stripe to
                the original payment method, usually within 14 days of the
                request.
              </p>
            </section>
            <section>
              <h2 className="font-display text-xl font-bold">
                5. Centre content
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
                6. Account deletion
              </h2>
              <p className="mt-2">
                A centre may permanently delete its account from the panel. The
                Stripe subscription is canceled and centre data is erased.
              </p>
            </section>
            <section>
              <h2 className="font-display text-xl font-bold">
                7. Public listing
              </h2>
              <p className="mt-2">{gdpr("publication")}</p>
            </section>
            <section>
              <h2 className="font-display text-xl font-bold">8. Operator</h2>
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
