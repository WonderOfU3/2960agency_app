# 2960 Agency Platform

A marketplace connecting creators (UGC + influencers) with establishments (restaurants, coffee shops, bars, etc.) for content collaborations.

## Overview

2960 Agency is a full-stack TypeScript monorepo built with:
- **Mobile App**: Expo + React Native + NativeWind
- **API**: Next.js 15 + tRPC 11 + Drizzle ORM
- **Admin**: Next.js 15 dashboard
- **Database**: Neon Postgres (serverless)
- **Auth**: Clerk
- **Payments**: Stripe
- **Emails**: Brevo
- **Storage**: Cloudflare R2
- **Push**: Expo Push Notifications

## Project Structure

```
apps/
  mobile/          # Expo mobile app (iOS + Android)
  api/             # Next.js API + tRPC + webhooks
  admin/           # Next.js admin dashboard
packages/
  db/              # Drizzle schema + migrations
  shared/          # Types, constants, business logic
  i18n/            # FR + EN translations
  ui/              # Design tokens + utilities
docs/              # Documentation
.github/           # CI/CD workflows
```

## Prerequisites

- **Node.js**: 20+
- **pnpm**: 9.12+
- **Neon Database**: Serverless Postgres instance
- **Clerk**: Auth accounts (web + mobile)
- **Stripe**: Payment processing + webhooks
- **Brevo**: Transactional email API
- **Cloudflare R2**: S3-compatible storage

## Installation

```bash
# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env
# Edit .env with your credentials
```

## Database Setup

1. Create a Neon database at https://neon.tech
2. Add `DATABASE_URL` to `.env`
3. Generate and run migrations:

```bash
pnpm db:generate
pnpm db:migrate
```

4. (Optional) Open Drizzle Studio:

```bash
pnpm db:studio
```

## Service Configuration

### Clerk (Authentication)

1. Create projects at https://dashboard.clerk.com (one for web, one for mobile)
2. Add keys to `.env`:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`
   - `CLERK_WEBHOOK_SECRET`
   - `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`

### Stripe (Payments)

1. Create account at https://stripe.com
2. Create products and prices for:
   - Basic/Active/Pro (monthly + yearly)
   - Assist addon
   - Managed addon
   - Pay-per-collab
3. Add keys to `.env`:
   - `STRIPE_SECRET_KEY`
   - `STRIPE_WEBHOOK_SECRET`
   - All `STRIPE_PRICE_*` IDs

### Brevo (Emails)

1. Create account at https://brevo.com
2. Verify domain `2960agency.com`
3. Add to `.env`:
   - `BREVO_API_KEY`
   - `BREVO_SENDER_EMAIL`
   - `BREVO_SENDER_NAME`

### Cloudflare R2 (Storage)

1. Create R2 bucket at Cloudflare
2. Generate access keys
3. Add to `.env`:
   - `R2_ACCOUNT_ID`
   - `R2_ACCESS_KEY_ID`
   - `R2_SECRET_ACCESS_KEY`
   - `R2_BUCKET_NAME`
   - `R2_PUBLIC_URL`

## Development

```bash
# Run all apps in dev mode
pnpm dev

# Or run individually:
pnpm api:dev       # API on :3001
pnpm mobile:dev    # Mobile app (Expo)
pnpm admin:dev     # Admin on :3002

# Linting & type checking
pnpm lint
pnpm typecheck

# Format code
pnpm format
```

## Mobile App (Expo)

```bash
cd apps/mobile

# Start Expo
pnpm start

# iOS
pnpm ios

# Android
pnpm android
```

### Font Setup

Place `TanBuster.otf` in `apps/mobile/assets/fonts/` (logo only).

### EAS Build

```bash
# Install EAS CLI
npm install -g eas-cli

# Configure
eas build:configure

# Build
eas build --platform ios
eas build --platform android

# Submit to stores
eas submit
```

## Deployment

### API & Admin (Vercel)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy API
cd apps/api
vercel

# Deploy Admin
cd apps/admin
vercel
```

### Database (Neon)

Migrations run automatically via `pnpm db:migrate` in CI or manually.

### Mobile (Expo EAS)

See EAS Build section above.

## Environment Variables

Key services required in `.env`:

- `APP_ENV`: development | staging | production
- `DATABASE_URL`: Neon Postgres connection string
- Clerk: publishable + secret keys + webhook secret
- Stripe: secret key + webhook secret + 9 price IDs
- Brevo: API key + sender email/name
- R2: account ID + access keys + bucket + public URL
- `ADMIN_CLERK_USER_IDS`: Comma-separated admin Clerk user IDs
- `SUPPORT_EMAIL`: support@2960agency.com

## CI/CD

GitHub Actions workflow (`.github/workflows/ci.yml`):
- Runs on push/PR to `main`
- Lints, type-checks, and tests all packages

## Roadmap

Post-MVP features:
- [ ] Analytics dashboard (PostHog)
- [ ] Error tracking (Sentry)
- [ ] Advanced creator search & matching
- [ ] Automated content reminders
- [ ] Multi-venue subscriptions
- [ ] Referral program
- [ ] Mobile deep linking
- [ ] Web app for creators

## Support

For issues or questions: support@2960agency.com

## License

Proprietary - All rights reserved
