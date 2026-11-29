# Soft-live checklist (no custom domain)

Live: https://paidikoi-stathmoi-1ir6.vercel.app  
Project: `paidikoi-stathmoi-1ir6` (`prj_aH4GxtTIBHAPxwhFzWzMYqcqky58`)  
Team: `team_QTO1NBvW9BnapR1sfz2naiJS`  
Installs already present (no resources yet):

| Integration | Config ID |
|---|---|
| Supabase | `icfg_8pxMtWNG5drMopmntiTIFe56` |
| Stripe | `icfg_8sRicQg9T7p5wPdsgwLJSzek` |
| Resend | `icfg_RYScN066n0XXsayGUtIskEPY` |

Smoke: `GET /api/status` (no secrets).

## Why the agent stopped here

Vercel MCP can list installs and set env vars, but **cannot** call
`POST /v1/storage/stores/integration/direct` (create Marketplace resource).
CLI `vercel integration add …` needs `vercel login` / `VERCEL_TOKEN`.
Resend Marketplace product **requires a domain** → keep soft-fail without key.

Cleanup note: accidental Blob store `paidikoi-probe-do-not-keep`
(`store_66uHysOj6UyJZ5Vc`) may have synced `BLOB_READ_WRITE_TOKEN` — delete it in
Storage if unused.

---

## A. Supabase (required for leaving demo)

1. Open [Vercel → paidikoi-stathmoi-1ir6 → Storage / Integrations](https://vercel.com/antonisv-9256/paidikoi-stathmoi-1ir6/stores)
2. **Supabase** install → **Create Database** (Free)  
   - Region: `fra1` (or `cdg1`)  
   - Prefix: `NEXT_PUBLIC_`  
   - Connect environments: Production + Preview + Development  
3. Confirm env present (Marketplace may also set publishable/secret aliases):  
   - `NEXT_PUBLIC_SUPABASE_URL`  
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` **or** `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`  
   - `SUPABASE_SERVICE_ROLE_KEY` **or** `SUPABASE_SECRET_KEY`  
4. Supabase → **SQL Editor** → paste `supabase/migrations/001_schema.sql` → Run  
5. Authentication → Email ON; for testing, disable **Confirm email**  
6. Vercel env: set `USE_DEMO_DATA=false` → **Redeploy** Production  
7. Check `GET /api/status` → `demo: false`, `supabase.public: true`

**CLI alternative** (after `vercel login` + `vercel link`):

```bash
vercel integration add supabase \
  --installation icfg_8pxMtWNG5drMopmntiTIFe56 \
  --name paidikoi-db \
  --meta region=fra1 \
  --meta publicEnvVarPrefix=NEXT_PUBLIC_ \
  --billing-plan free \
  -e production -e preview -e development
vercel env pull .env.local
# then run 001_schema.sql, set USE_DEMO_DATA=false, redeploy
```

## B. Stripe (checkout)

1. Same Storage/Integrations → **Stripe** → create/share resource for this project  
   (claim sandbox in browser if prompted)  
2. Stripe Dashboard → Products:  
   - Monthly **€14.90** / month  
   - Yearly **€150** / year  
3. Copy Price IDs → Vercel env: `STRIPE_PRICE_MONTHLY`, `STRIPE_PRICE_YEARLY`  
4. Ensure `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` synced  
5. Webhooks → Add endpoint:  
   `https://paidikoi-stathmoi-1ir6.vercel.app/api/stripe/webhook`  
   Events: `checkout.session.completed`,  
   `customer.subscription.created|updated|deleted`  
   → set `STRIPE_WEBHOOK_SECRET`  
6. Customer Portal: plan switch + card update  
7. Redeploy → `/api/status` → `stripe.configured: true`  
   Checkout without auth still 401; without Stripe still `503 stripe_not_configured`

## C. Resend (optional soft-live)

Marketplace Resend product **requires owning a domain** → skip until domain.

Without `RESEND_API_KEY`: contact `POST /api/contact` returns `{ ok: true, emailed: false }`.  
Keep `CONTACT_FROM_EMAIL=Παιδικοί Σταθμοί <onboarding@resend.dev>`.

Later with domain: create Resend resource → sync `RESEND_API_KEY` → verify domain → update From.

## D. After all connected

- [ ] `/api/status` demo false, supabase+stripe true  
- [ ] `/el` lists DB centres (not only demo)  
- [ ] Auth + panel works  
- [ ] Checkout returns Stripe URL when logged in  
- [ ] Contact accepts; `emailed` true only with Resend  
