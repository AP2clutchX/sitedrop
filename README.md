# SiteDrop

Custom websites for local pros. Built first, pay $249 only if you love it.

## What it does

- Generates a mobile-first preview site for each business at `/preview/[slug]`
- Lets anyone on the homepage create an instant preview
- Takes a one-time $249 payment, then publishes a banner-free live site at `/site/[slug]`
- Lets the buyer customize the live site and download a ready-to-host ZIP
- Gives the owner a password-protected outreach hub at `/admin`

## Local development

```bash
npm install
npm run dev
```

Local data is stored in `.pglite/`. The published app uses Postgres.

Checkout requires `STRIPE_SECRET_KEY`. Admin login requires `SITEDROP_ADMIN_PASSWORD`.
On this development machine only, checkout can use a local preview session when Stripe is not configured.

Admin preview links and SMS/DM/email scripts use the live request origin. Set `PUBLIC_BASE_URL` when the public host should be forced, for example `https://sitedrop.onrender.com`.
