# Παιδικοί Σταθμοί — τι μένει (Antonis)

Site: https://paidikoi-stathmoi-1ir6.vercel.app  
Status: https://paidikoi-stathmoi-1ir6.vercel.app/api/status

## Already done by agent (2026-11-29)

- Stripe **Live** keys on Vercel project `paidikoi-stathmoi-1ir6`
- Live prices: Monthly **€14.90** / Yearly **€150**
- Live webhook: `https://paidikoi-stathmoi-1ir6.vercel.app/api/stripe/webhook`
- `RESEND_API_KEY` set (shared Resend account; sender still `CONTACT_FROM_EMAIL` = onboarding@resend.dev until own domain)
- Production redeploy after env updates

## You must still do

### 1) Supabase (blocker for real data / auth)

1. Open [Vercel → Supabase](https://vercel.com/dashboard/integrations/supabase)
2. Create/connect a Supabase resource to project **paidikoi-stathmoi-1ir6**
3. Confirm these envs exist on the project:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or Marketplace publishable alias the app accepts)
   - `SUPABASE_SERVICE_ROLE_KEY` (or Marketplace secret alias)
4. In Supabase SQL editor, run: `supabase/migrations/001_schema.sql`
5. Vercel env: set `USE_DEMO_DATA=false`
6. Redeploy (or tell the agent)

### 2) Resend domain (better deliverability / branding)

Until a Paidikoi domain exists, email works via Resend API with `onboarding@resend.dev` (limits apply).  
When you have a domain: verify it in Resend → set `CONTACT_FROM_EMAIL` to e.g. `Παιδικοί Σταθμοί <noreply@your-domain>` → redeploy.

### 3) Custom domain (optional / waiting)

Add when approved/purchased. Then update `NEXT_PUBLIC_APP_URL` and Stripe webhook URL to the custom domain.

## Quick check after Supabase

```bash
curl -sS https://paidikoi-stathmoi-1ir6.vercel.app/api/status
```

Expect roughly: `demo:false`, `supabase.public:true`, `supabase.service:true`, `contact.resend:true`, `stripe.configured:true`.
