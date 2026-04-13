# Architecture Documentation

## System Overview

2960 Agency is a TypeScript monorepo marketplace platform connecting content creators with hospitality venues.

### Tech Stack

- **Monorepo**: Turborepo + pnpm workspaces
- **Mobile**: Expo SDK 52 + Expo Router + React Native 0.76 + NativeWind
- **Backend**: Next.js 15 (App Router) + tRPC 11 + Drizzle ORM
- **Admin**: Next.js 15 (App Router) + Tailwind
- **Database**: Neon Postgres (serverless, HTTP-based)
- **Auth**: Clerk (multi-platform)
- **Payments**: Stripe (Checkout + Billing Portal)
- **Emails**: Brevo (transactional)
- **Storage**: Cloudflare R2 (S3-compatible)
- **Push**: Expo Push Notifications
- **Deployment**: Vercel (API + admin), Expo EAS (mobile), Neon (DB)

## Monorepo Layout

```
/
├── apps/
│   ├── mobile/          End-to-end type-safe via tRPC
│   ├── api/             tRPC server + webhooks
│   └── admin/           Server-rendered Next.js pages
├── packages/
│   ├── db/              Single source of truth for schema
│   ├── shared/          Business logic, no framework deps
│   ├── i18n/            Locale dictionaries (FR + EN)
│   └── ui/              Design tokens, consumed by mobile + admin
```

**Type-Safety Flow**:
1. Schema defined in `@2960/db`
2. Business logic in `@2960/shared`
3. tRPC routers in `apps/api` import both
4. Mobile imports `AppRouter` type for full client-side safety

## Authentication

### Clerk Integration

- **Web (API + Admin)**: `@clerk/nextjs` middleware
- **Mobile**: `@clerk/clerk-expo` + SecureStore token cache
- **User Provisioning**: On first sign-in, user picks role (creator/business), tRPC `users.ensureProvisioned` creates DB record
- **Admin Check**: `users.isAdmin` (DB flag) OR `ADMIN_CLERK_USER_IDS` (env allow-list)

### Auth Flow

1. User signs in via Clerk (email + code)
2. Clerk webhook syncs to `users` table
3. API context loads user from DB via `clerkUserId`
4. Role-based procedures enforce access (`creatorProcedure`, `businessProcedure`, `adminProcedure`)

## Database Schema

### Core Entities

- **users**: Clerk mirror + GDPR flags + role
- **creator_profiles**: Bio, category (UGC/influencer), scoring
- **creator_platform_links**: Social accounts
- **creator_samples**: Portfolio content
- **business_accounts**: Legal entity info
- **business_venues**: Physical locations (1 subscription per venue)
- **subscriptions**: Stripe subscription state + usage tracking
- **offers**: Published opportunities with variants (UGC/influencer-specific)
- **offer_slots**: Weekly recurring time slots
- **collabs**: State machine from request → completion
- **collab_deliverables**: Content submissions
- **reviews**: Bidirectional ratings
- **notifications**: In-app, email, and push tracking

### Key Design Decisions

- **1 account = 1 role**: User picks creator OR business at onboarding
- **1 subscription = 1 venue**: Multi-venue businesses need multiple subscriptions
- **Collab state machine**: Enforced via `canTransition()` from `@2960/shared`
- **Creator scoring**: Bayesian-smoothed 0-100 score (rating, completion, punctuality, delivery speed)

## Collab State Machine

```
requested → accepted → awaiting_content → content_submitted → content_validated → completed
  ├→ counter_offered (auto-accept if offer.autoAcceptCounterOffers)
  ├→ declined
  ├→ canceled (blocked <24h before slot)
  ├→ expired
  └→ disputed
```

**Quota Decrement**: Only when `status = 'content_validated'`

## Scheduling System

- **Offer Slots**: Weekly recurring grid (weekday + time + capacity)
- **Default Duration**: 1 hour per collab
- **Same-Day**: Configurable per offer (`sameDayAllowed`)
- **Cancellation**: Blocked <24h before scheduled time

## Scoring Algorithm

Creator score (0-100) computed after each `content_validated`:

```typescript
score = 
  smoothedRating * 0.35 +
  smoothedCompletionRate * 0.25 +
  smoothedPunctuality * 0.25 +
  smoothedDeliverySpeed * 0.15
```

Uses Bayesian priors (5 virtual collabs) to avoid early volatility.

## Notification System

### Architecture

`services/notifications.ts` orchestrates multi-channel delivery:

1. Check `notification_preferences` (user can disable per type/channel)
2. Fan out to enabled channels:
   - **In-app**: Insert into `notifications` table
   - **Email**: Call Brevo API
   - **Push**: Load user's push tokens, send via Expo

### Types

- Collab lifecycle: request, accepted, declined, counter-offer, reminder 24h
- Content: submitted, validated, rejected
- Reviews, messages, subscription events

## Upload Flow (R2)

1. Client requests signed upload URL via `uploads.createUploadUrl`
2. API validates size (25MB images, 500MB videos)
3. R2 service generates pre-signed PUT URL (5min expiry)
4. Client uploads directly to R2
5. Client saves public URL in collab deliverable

## Subscription & Billing

### Trial

- **30 days + 3 free collabs** per venue
- No payment method required upfront (Stripe trial mode)

### Plans

| Plan | Monthly | Yearly | Collabs | Extra Cost |
|------|---------|--------|---------|------------|
| Pay-per-use | €0 | — | 0 | €35 |
| Basic | €29 | €278 (-20%) | 1 | €20 |
| Active | €69 | €662 (-20%) | 4 | €12 |
| Pro | €119 | €1142 (-20%) | Unlimited | — |

### Add-ons (Pro-only)

- Assist: +€249/mo
- Managed: +€399/mo

### Stripe Integration

- **Checkout**: Create session with trial, redirect to success/cancel
- **Billing Portal**: Self-service subscription management
- **Webhooks**: Sync `customer.subscription.*` and `invoice.*` events to DB

## Internationalization

- **Languages**: French (default), English
- **Auto-detection**: Via `expo-localization` on mobile
- **Storage**: User can override in profile (`locale` field)
- **Typed Keys**: `createT(locale)` helper, consumed via `useI18n()` hook

## Mobile App Architecture

### Expo Router File-Based Routing

```
app/
  _layout.tsx                ClerkProvider → TRPCProvider → I18nProvider
  index.tsx                  Redirect based on auth + role
  (auth)/                    Welcome, sign-in, sign-up, choose-role
  (onboarding)/              Creator/business wizards
  (creator)/                 Tabs: dashboard, feed, collabs, notifs, profile
  (business)/                Tabs: dashboard, offers, creators, collabs, subscription
  collab/[id].tsx            Detail screen
  offer/[id].tsx             Offer detail + request flow
```

### Providers Order

1. `ClerkProvider` (auth)
2. `TRPCProvider` (API client + React Query)
3. `I18nProvider` (translations)
4. `SafeAreaProvider` (layout)

### NativeWind (Tailwind for RN)

- Tokens from `@2960/ui` consumed in `tailwind.config.js`
- Warm paper palette (`#FBF8F3` background, `#D97706` amber accent)

## Admin Panel

- **Auth Guard**: `requireAdmin()` server function
- **Pages**: Dashboard (stats), users list, moderation queue (reports)
- **Tech**: Next.js 15 App Router, server components, Tailwind

## Webhooks

### Stripe (`/api/webhooks/stripe`)

- Verify signature via `STRIPE_WEBHOOK_SECRET`
- Handle: `customer.subscription.*`, `invoice.*`
- Sync to `subscriptions` + `invoices` tables

### Clerk (`/api/webhooks/clerk`)

- Verify via Svix signature
- Handle: `user.updated`, `user.deleted`
- Sync email, soft-delete users

## Deployment

### Vercel (API + Admin)

- Auto-deploy on push to `main`
- Edge runtime compatible (Neon serverless driver)
- Env vars set in project settings

### Expo EAS (Mobile)

```bash
eas build --platform ios
eas build --platform android
eas submit
```

### Neon (Database)

- Migrations via `pnpm db:migrate` (can run in CI or manually)
- Connection pooling built-in

## Security

- **SQL Injection**: Parameterized queries via Drizzle
- **Auth**: Clerk middleware enforces authentication
- **Authorization**: Resource ownership verified in tRPC routers (joins on userId)
- **Rate Limiting**: Handled by Vercel + Clerk
- **Secrets**: Never logged, stored in env vars
- **GDPR**: User data export + deletion endpoints

## Monitoring & Observability

### Planned (not scaffolded in MVP)

- **Sentry**: Error tracking
- **PostHog**: Product analytics
- **Stripe Dashboard**: Payment monitoring
- **Clerk Dashboard**: User analytics
- **Neon Metrics**: DB performance

## Performance Considerations

- **tRPC Batching**: Multiple queries in single HTTP request
- **React Query Caching**: Dedupe + background refetch
- **Neon HTTP Protocol**: Low latency serverless queries
- **Expo OTA Updates**: Fast mobile iteration
- **Image Optimization**: R2 + CDN (Cloudflare)

## Future Improvements

- [ ] Mobile deep linking (offers, collabs)
- [ ] Real-time messaging (WebSockets or Pusher)
- [ ] Advanced search (Algolia or MeiliSearch)
- [ ] Content moderation (AI-based)
- [ ] Multi-language content (beyond UI)
- [ ] Web app for creators (Next.js)
- [ ] Analytics dashboards (Tremor or Recharts)
- [ ] A/B testing framework
- [ ] Referral tracking
- [ ] Seasonal campaigns
