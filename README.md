# AI Tech Lab

Production-ready SaaS foundation built with Next.js 14 App Router, Supabase (DB + OTP auth), Stripe subscriptions, and Vercel-friendly deployment defaults.

## Stack

- Next.js 14 (App Router)
- Supabase Postgres + Auth (email OTP)
- Stripe Checkout + Webhooks
- TypeScript + ESLint

## Module Layout

- `modules/packs` pack and mission domain logic
- `modules/billing` Stripe checkout + subscription sync logic
- `modules/ai` AI-specific orchestration
- `modules/jobs` async job persistence/status logic

## Routes

- `GET /login` OTP request page
- `GET /verify` OTP callback verification
- `GET /dashboard` protected dashboard
- `GET /dashboard/packs/[slug]` mission tracking view
- `POST /api/billing/checkout` create Stripe checkout session
- `POST /api/stripe/webhook` Stripe webhook ingestion (idempotent)
- `POST /api/ai/jobs` create AI job
- `GET /api/ai/jobs/[jobId]` poll AI job status

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create environment file:

```bash
cp .env.example .env.local
```

3. Fill in values in `.env.local`:

- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `STRIPE_PRICE_ID`

4. Run Supabase migration from `supabase/migrations/20260211120000_init.sql`.

5. Run the app:

```bash
npm run dev
```

## Validation Run

- `npm run typecheck`
- `npm run lint`
- `npm run build` (with env vars set)

## Deployment (Vercel)

- Import repository into Vercel
- Configure all env vars in Vercel Project Settings
- Set Stripe webhook endpoint to:

`https://<your-domain>/api/stripe/webhook`

- Deploy
