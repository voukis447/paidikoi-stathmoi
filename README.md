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

## Production (Vercel `paidikoi-stathmoi-1ir6`)

Live: https://paidikoi-stathmoi-1ir6.vercel.app/el  
Status: https://paidikoi-stathmoi-1ir6.vercel.app/api/status  

Already set: `NEXT_PUBLIC_APP_URL`, `USE_DEMO_DATA=true`, `CONTACT_FROM_EMAIL`, `CONTACT_NOTIFY_EMAIL`.  
Contact form soft-fails without Resend (`emailed: false`). Stripe/Checkout returns `503 stripe_not_configured` until keys exist. Domain left for later.

Marketplace installs exist (Supabase / Stripe / Resend) but **no resources yet** — agent cannot provision them without dashboard or `VERCEL_TOKEN` CLI login.  
**Exact clicks:** see [`docs/SOFT_LIVE_CHECKLIST.md`](docs/SOFT_LIVE_CHECKLIST.md).

### Connect (dashboard summary)

1. **Supabase** — Create Database on install → connect project → run `supabase/migrations/001_schema.sql` → `USE_DEMO_DATA=false` → redeploy  
   App accepts Marketplace aliases (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`) as well as classic anon/service keys.  
2. **Resend** — skip until custom domain (product requires domain); keep soft-fail + `onboarding@resend.dev`  
3. **Stripe** — connect/claim → Prices €14.90/mo + €150/yr → `STRIPE_*` + webhook  
   Webhook: `https://paidikoi-stathmoi-1ir6.vercel.app/api/stripe/webhook`  
   Events: `checkout.session.completed`, `customer.subscription.created|updated|deleted`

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
| `CONTACT_NOTIFY_EMAIL` | το email σου | Προαιρετικό BCC |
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
