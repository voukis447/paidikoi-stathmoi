# Παιδικοί Σταθμοί Κύπρου

Κατάλογος παιδικών σταθμών στην Κύπρο: τιμή, ελεύθερες θέσεις, φαγητό ημέρας/εβδομάδας και απευθείας επικοινωνία με τον σταθμό. Οι σταθμοί εμφανίζονται με συνδρομή Stripe.

## Stack

- Next.js (App Router) + TypeScript + Tailwind
- Supabase (Postgres + Auth + RLS)
- Stripe (μηνιαία / ετήσια + 14ήμερη δοκιμή)
- Resend (email φόρμας επικοινωνίας)
- next-intl (Ελληνικά προεπιλογή, Αγγλικά)

## Γρήγορη εκκίνηση (demo)

```bash
cp .env.example .env.local
npm install
npm run dev
```

Με `USE_DEMO_DATA=true` (ή χωρίς Supabase keys) η δημόσια λίστα δουλεύει με demo σταθμούς.

Άνοιξε [http://localhost:3000/el](http://localhost:3000/el).

## Τι χρειάζομαι από εσένα (API keys)

| Μεταβλητή | Πού | Γιατί |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API | Auth + βάση |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ίδιο | Client/RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | ίδιο (μυστικό) | Webhooks, διαγραφή λογαριασμού, logs |
| `STRIPE_SECRET_KEY` | Stripe → Developers → API keys | Checkout / Portal |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | ίδιο | (προαιρετικό για μελλοντικά Elements) |
| `STRIPE_WEBHOOK_SECRET` | Stripe → Webhooks | Ενημέρωση συνδρομής |
| `STRIPE_PRICE_MONTHLY` | Stripe Price ID για 14,90€/μήνα | Μηνιαία συνδρομή |
| `STRIPE_PRICE_YEARLY` | Stripe Price ID για 150€/έτος | Ετήσια συνδρομή |
| `RESEND_API_KEY` | Resend dashboard | Email στη φόρμα |
| `CONTACT_FROM_EMAIL` | verified domain στο Resend | Από ποιον στέλνονται τα emails |
| `NEXT_PUBLIC_APP_URL` | το public URL σου | Redirects / absolute links |

### Stripe setup (μία φορά)

1. Δημιούργησε Products:
   - Monthly: €14.90 / month
   - Yearly: €150 / year
2. Αντίγραψε τα Price IDs στα `STRIPE_PRICE_*`.
3. Webhook endpoint: `https://<domain>/api/stripe/webhook`
   Events: `checkout.session.completed`, `customer.subscription.created|updated|deleted`
4. Customer Portal: ενεργοποίησε αλλαγή πλάνου (μηνιαίο ↔ ετήσιο) και ενημέρωση κάρτας.

### Supabase setup

1. Τρέξε το SQL από `supabase/migrations/001_schema.sql` στο SQL Editor.
2. Authentication → Email provider ON.
3. Για εύκολο testing: Authentication → Providers → Email → **απενεργοποίησε** “Confirm email”.
4. (Προαιρετικά) χρονοδρομολόγησε `select public.purge_expired_contact_logs();` καθημερινά.

## Scripts

```bash
npm run dev
npm run build
npm test
npm run lint
```

## GDPR / παιδιά

Η εφαρμογή **δεν** ζητά και **δεν** αποθηκεύει στοιχεία παιδιών. Η φόρμα έχει μόνο όνομα γονέα, τηλέφωνο, μήνυμα + προειδοποίηση. Το μήνυμα πάει με email στον σταθμό· τυχόν logs σβήνονται μετά από 30 μέρες.
