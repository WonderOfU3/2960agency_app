# BRIEF — 2960 Agency MVP (mobile app + backend + admin)

Tu vas bootstrapper un monorepo complet pour **2960 Agency**, une marketplace qui connecte créateurs (UGC + influenceurs) avec des établissements (restos, coffee shops, bars, brunch, bakeries) autour de collabs contenu.

Le site marketing https://2960agency.com existe déjà (formulaires d'inscription uniquement). Tu dois construire **uniquement** : l'app mobile (primary client), l'API backend, et un back-office admin.

Travaille sur la branche `claude/2960-agency-platform-uMV5W`. Pousse à la fin.

## 1. Stack validée (ne pas dévier)

- **Monorepo** : Turborepo + pnpm workspaces
- **Mobile** : Expo SDK 52 + Expo Router + React Native 0.76 + NativeWind + TypeScript
- **Backend API** : Next.js 15 (App Router) + tRPC 11 + Drizzle ORM
- **Admin** : Next.js 15 séparé (auth Clerk-gated)
- **DB** : Neon Postgres (serverless) + Drizzle
- **Auth** : Clerk (mobile via `@clerk/clerk-expo`, web via `@clerk/nextjs`)
- **Paiements** : Stripe (Checkout + Billing Portal + webhooks)
- **Email transactionnel** : **Brevo** (PAS Resend — le domaine 2960agency.com est déjà connecté à Brevo)
- **Storage fichiers** : Cloudflare R2 via S3 SDK + signed PUT URLs
- **Push notifs** : Expo Push Notifications
- **Monitoring** : Sentry + PostHog (à scaffolder, init optionnelle)
- **Hébergement** : Vercel (api + admin) + Expo EAS (mobile) + Neon + R2

## 2. Structure monorepo attendue


apps/
mobile/ # Expo app
api/ # Next.js API + webhooks + tRPC
admin/ # Next.js admin dashboard
packages/
db/ # Drizzle schema + migrations (@2960/db)
shared/ # enums, types, plans, scoring, collab-state (@2960/shared)
i18n/ # FR + EN translations (@2960/i18n)
ui/ # design tokens + cn helper (@2960/ui)
docs/
ARCHITECTURE.md
legal/{PRIVACY,TERMS,CGV}.md
.github/workflows/ci.yml
.env.example
README.md


## 3. Règles produit (PRD)

### Rôles
- **Un compte = un rôle** (creator OU business). Admin = overlay flag `is_admin` sur users.
- Langues : FR + EN dès MVP.
- Marché : Île-de-France au lancement (Paris arrondissements + IDF departments).

### Collabs — state machine

requested → accepted → awaiting_content → content_submitted → content_validated → completed
├→ counter_offered (auto-accept si offer.autoAcceptCounterOffers)
├→ declined / canceled / expired / disputed

- Annulation < 24h du créneau : bloquée, utilisateur doit email support.
- Créneau par défaut : **1h**, capacité ≥ 1 (plusieurs créateurs par slot possibles).
- Delivery window contenu : configurable par offre, 2-7 jours (default 5).
- Collab "complétée" = contenu livré ou lien de post collé + validé business.
- Review après validation contenu : 2 sides, rating 0.5..5 par pas de 0.5, criteria JSONB par rôle.

### Offres
- 1 offre peut cibler `ugc` / `influencer` / `both` (variants avec briefs différents).
- Config per-offer : `sameDayAllowed`, `autoAcceptRequests`, `autoAcceptCounterOffers`, `deliveryWindowDays`.

### Abonnements (Stripe)
**1 abonnement = 1 adresse** (venue). Si business veut 2 adresses = 2 abonnements.

Trial : **30 jours + 3 collabs offertes** par venue.

Plans :
| Plan | Prix/mois | Inclus | Collab extra |
|---|---|---|---|
| `pay_per_use` | 0€ | 0 | 35€/collab |
| `basic` | 29€ | 1 collab | 20€ |
| `active` | 69€ | 4 collabs | 12€ |
| `pro` | 119€ | Illimité (fair use) | — |

Add-ons **Pro-only** :
- `assist` : +249€/mois
- `managed` : +399€/mois

**Annuel : -20%** sur tous les plans. Une collab compte (décrémente quota) quand le contenu est validé (`content_validated`).

### Scoring créateurs
Bayesian-smoothed, poids :
- rating (0.35)
- completion_rate (0.25)
- punctuality (0.25)
- delivery_speed (0.15)

Score 0-100, recomputé après chaque `content_validated`.

### Feed créateur (catégories éditorialisées)
- `new`, `your_favorites`, `authentic_restaurants`, `concept_restaurants`, `needs_help`

Filtres : arrondissement, type de lieu, cuisine, party size (1/2/3+), same-day.
Le créateur ne voit QUE la variant qui matche sa catégorie (UGC ou Influencer).

## 4. Design / UI

- **Light mode par défaut**, dark supporté (le site web 2960agency.com est très sombre → l'app doit être **plus claire**).
- Palette warm paper (off-white `#FBF8F3`) + accent golden-amber `#D97706`.
- **Police Tan Buster UNIQUEMENT pour le logo** (loader via `expo-font`, fichier à placer dans `apps/mobile/assets/fonts/TanBuster.otf`). Le reste utilise Inter / system.
- NativeWind pour le styling (Tailwind en RN).
- Design tokens centralisés dans `packages/ui/src/tokens.ts` consommés par mobile (tailwind.config.js) et admin (tailwind.config.ts).

## 5. Schéma DB (Drizzle)

Tables à créer :
- `users` (Clerk mirror + GDPR flags + isAdmin)
- `creator_profiles`, `creator_platform_links`, `creator_samples`, `creator_availability`
- `business_accounts` (légal) + `business_venues` (1 par subscription) + `venue_images`
- `subscriptions` (Stripe, 1/venue, tracks trial + period usage) + `invoices`
- `offers` + `offer_variants` (ugc/influencer briefs) + `offer_slots` (weekly grid)
- `collabs` (state machine) + `collab_counter_offers` + `collab_deliverables` + `collab_messages`
- `reviews` (rating numeric 3,1 ; criteria jsonb ; unique [collab, fromRole])
- `notifications` + `notification_preferences` (per user/type/channel) + `push_tokens`
- `reports` (moderation) + `audit_logs` (admin)

Enums PG : `user_role`, `locale`, `account_status`, `creator_category`, `platform`, `venue_type`, `plan`, `addon`, `billing_interval`, `subscription_status`, `offer_status`, `offer_target`, `slot_part_of_day`, `weekday`, `collab_status`, `request_initiator`, `deliverable_kind`, `deliverable_status`, `message_kind`, `notification_channel`, `notification_type`, `report_reason`, `report_status`, `audience_tier`.

Index importants : clerkUserId unique, email unique, scoped searches (venue, creator, status).

## 6. API — routers tRPC

Dans `apps/api/src/trpc/routers/` :
- `users` : ensureProvisioned, me, updateLocale, acceptLegal, requestDataExport (GDPR), deleteAccount, notificationPrefs, setNotificationPref, ping (public)
- `creators` : upsertMe, addPlatformLink, removePlatformLink, addSample, getMe, getById, search (businesses only), publicProfile (public)
- `businesses` : ensureAccount, createVenue, updateVenue, listMyVenues, publicVenue (public)
- `offers` : create (avec variants+slots), publish, pause, close, listMine, getById, feed (creator-scoped avec filtres)
- `collabs` : request, listMine (tabs: requests/in_progress/past), getById, accept, decline, cancel (bloque <24h), proposeCounterOffer (auto-accept si offer.autoAcceptCounterOffers), markOccurred, submitContent, validateContent, reportLate
- `messages` : list, send, markRead (per-role)
- `reviews` : submit (fait passer collab en completed si les 2 sides ont reviewé ; recompute avgs)
- `subscriptions` : catalog, startCheckout (Stripe Checkout avec trial 30j), openBillingPortal, mySubscriptions
- `notifications` : list, markRead, markAllRead, registerPushToken, unregisterPushToken
- `uploads` : createUploadUrl (R2 signed PUT, max 25MB image / 500MB vidéo)
- `admin` : stats, listUsers, listPendingCreators, verifyCreator, listReports, resolveReport

Middlewares procedures : `publicProcedure`, `authedProcedure`, `userProcedure`, `creatorProcedure`, `businessProcedure`, `adminProcedure`.

Context : charge user DB via Clerk userId + résout `isAdmin` (flag DB OU env `ADMIN_CLERK_USER_IDS`).

## 7. Services backend

- `services/stripe.ts` — Stripe client singleton
- `services/brevo.ts` — POST `https://api.brevo.com/v3/smtp/email` avec API key
- `services/r2.ts` — AWS SDK S3-compatible, `createSignedUploadUrl(key, contentType, expiresSeconds=300)`
- `services/expo-push.ts` — POST `https://exp.host/--/api/v2/push/send`
- `services/notifications.ts` — `notifyCollabEvent(db, {collabId, type})` : insert in-app + fan-out push + email selon `notification_preferences`, copy FR/EN selon `user.locale`

## 8. Webhooks

- `app/api/webhooks/stripe/route.ts` : vérif signature `STRIPE_WEBHOOK_SECRET`, sync `customer.subscription.*` + `invoice.*` vers DB
- `app/api/webhooks/clerk/route.ts` : vérif svix signature, sync `user.updated` + `user.deleted`
- `app/api/health/route.ts` : ping
- `app/api/trpc/[trpc]/route.ts` : tRPC fetch handler

Middleware Next.js avec Clerk clerkMiddleware ; routes publiques : `/`, `/api/health`, `/api/webhooks/*`, `users.ping`, `creators.publicProfile`, `businesses.publicVenue`.

## 9. Mobile app — screens

Expo Router structure (file-based) :

app/
_layout.tsx # ClerkProvider + tRPC + I18n + fonts (Tan Buster)
index.tsx # Redirect splash: guest→welcome, new user→choose-role, onboarding→wizard, else tabs
(auth)/
_layout.tsx, welcome.tsx, sign-in.tsx, sign-up.tsx (email+code), choose-role.tsx
(onboarding)/
_layout.tsx, creator.tsx (5-step wizard), business.tsx (venue form)
(creator)/
_layout.tsx (tabs), dashboard.tsx, feed.tsx, collabs.tsx, notifications.tsx, profile.tsx
(business)/
_layout.tsx (tabs), dashboard.tsx, offers.tsx, creators.tsx, collabs.tsx, subscription.tsx
collab/[id].tsx # Detail avec actions selon status
offer/[id].tsx # Detail avec bouton "Envoyer demande"
offer/new.tsx # Create offer (draft)
creator/[id].tsx # Public profile


Providers dans `_layout.tsx` root : `ClerkProvider` (avec SecureStore token cache) → `ClerkLoaded` → tRPC Provider (QueryClient) → I18nProvider → SafeAreaProvider → Stack.

Composants partagés dans `src/components/` : `Themed.tsx` (Text/Surface/Screen/Button), `Logo.tsx` (Tan Buster), `StatusBadge.tsx` (couleur par status selon mapping PRD : yellow=requested, blue=accepted, orange=today/awaiting, purple=submitted, green=validated, red=disputed).

## 10. i18n FR + EN

Bundle typé dans `packages/i18n/src/locales/{fr,en}.ts`. Helper `createT(locale)` + `useI18n()` hook. Auto-détection via `expo-localization`. Keys pour : `common.*`, `auth.*`, `onboarding.*`, `tabs.*`, `dashboard.*`, `collabTabs.*`, `collabStatus.*`, `feed.*`, `offer.*`, `plans.*`, `review.*`, `settings.*`.

## 11. Admin (Next.js)

Pages :
- `/` : stats dashboard (users, venues, collabs, open reports) + pending creators list
- `/sign-in` : Clerk SignIn component
- `/forbidden` : accès refusé
- `/moderation` : queue reports
- `/users` : table users

`src/lib/guard.ts` : `requireAdmin()` qui check DB `users.isAdmin` OU env allow-list `ADMIN_CLERK_USER_IDS`, redirige sinon.

## 12. .env.example

Inclure : `APP_ENV`, `DATABASE_URL`, Clerk keys (publishable + secret + webhook, exposés aux clients en `NEXT_PUBLIC_*` et `EXPO_PUBLIC_*`), Stripe (secret + webhook secret + 8 price IDs : BASIC/ACTIVE/PRO × monthly/yearly + ASSIST + MANAGED + PAY_PER_COLLAB), Brevo (API key + sender email/name), R2 (account + access keys + bucket + public URL), Sentry DSN, PostHog keys, ADMIN_CLERK_USER_IDS, SUPPORT_EMAIL.

## 13. Docs

- `README.md` : présentation, prérequis, install, setup DB, setup services (Clerk/Stripe/Brevo/R2), run local, EAS build, CI, roadmap.
- `docs/ARCHITECTURE.md` : monorepo layout, type-safety, auth, schema, state machine, scheduling, scoring, notifications, uploads, billing, envs, deployment, roadmap post-MVP.
- `docs/legal/PRIVACY.md`, `TERMS.md`, `CGV.md` : drafts en français à faire relire par juriste (placeholders `<<...>>` pour éléments à compléter).

## 14. CI

`.github/workflows/ci.yml` : pnpm setup 9.12, node 20, `pnpm lint`, `pnpm typecheck`, `pnpm test` sur push/PR vers main.

## 15. Ordre d'implémentation

Dans cet ordre, pour pouvoir tester incrémentalement :

1. Tooling racine (package.json, turbo.json, pnpm-workspace, tsconfig.base, .gitignore, .prettierrc, .editorconfig, .env.example, CI)
2. `packages/db` : enums.ts + 12 fichiers schema + client.ts + migrate.ts + drizzle.config.ts
3. `packages/shared` : plans.ts, constants.ts, types.ts, scoring.ts, collab-state.ts, utils.ts
4. `packages/i18n` : index + locales/fr.ts + locales/en.ts
5. `packages/ui` : tokens.ts + cn.ts
6. `apps/api` : env.ts + trpc core (context, trpc, root) + 11 routers + 5 services + 4 route handlers + middleware
7. `apps/mobile` : config (app.json, babel, metro, tailwind, global.css) + lib (env, clerk-storage, trpc, i18n) + components (Themed, Logo, StatusBadge) + tout l'arbre app/
8. `apps/admin` : config + middleware + lib/guard + pages
9. Docs (README, ARCHITECTURE, legal/*)

## 16. Contraintes techniques importantes

- TypeScript strict partout (`noUncheckedIndexedAccess: true`).
- End-to-end type-safety : mobile importe `AppRouter` depuis `@2960/api/src/trpc/client-export`.
- Neon via `@neondatabase/serverless` + `drizzle-orm/neon-http` (compatible edge/serverless).
- Metro config doit watcher `workspaceRoot` pour que les packages workspace rechargent à chaud.
- Tan Buster chargée via `Font.useFonts({ TanBuster: require('../assets/fonts/TanBuster.otf') })` ; fallback silencieux si fichier absent (on documente dans README qu'il doit être fourni).
- `packages/db/src/schema/users.ts` : ne pas faire d'import circulaire depuis notifications.ts.
- Authorization par ressource dans chaque router : vérifier ownership via joins (creator → userId, venue → account.userId).

## 17. À la fin

- `git add -A`
- Commit propre avec message descriptif
- `git push -u origin claude/2960-agency-platform-uMV5W`

Ne crée PAS de pull request.

---

Vas-y. Si tu as une question de blocage, pose-la ; sinon exécute de bout en bout.
