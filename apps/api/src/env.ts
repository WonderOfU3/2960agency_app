import { z } from 'zod';

const envSchema = z.object({
  APP_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  DATABASE_URL: z.string().url(),
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: z.string(),
  CLERK_SECRET_KEY: z.string(),
  CLERK_WEBHOOK_SECRET: z.string(),
  STRIPE_SECRET_KEY: z.string(),
  STRIPE_WEBHOOK_SECRET: z.string(),
  STRIPE_PRICE_BASIC_MONTHLY: z.string(),
  STRIPE_PRICE_BASIC_YEARLY: z.string(),
  STRIPE_PRICE_ACTIVE_MONTHLY: z.string(),
  STRIPE_PRICE_ACTIVE_YEARLY: z.string(),
  STRIPE_PRICE_PRO_MONTHLY: z.string(),
  STRIPE_PRICE_PRO_YEARLY: z.string(),
  STRIPE_PRICE_ADDON_ASSIST: z.string(),
  STRIPE_PRICE_ADDON_MANAGED: z.string(),
  STRIPE_PRICE_PAY_PER_COLLAB: z.string(),
  BREVO_API_KEY: z.string(),
  BREVO_SENDER_EMAIL: z.string().email(),
  BREVO_SENDER_NAME: z.string(),
  R2_ACCOUNT_ID: z.string(),
  R2_ACCESS_KEY_ID: z.string(),
  R2_SECRET_ACCESS_KEY: z.string(),
  R2_BUCKET_NAME: z.string(),
  R2_PUBLIC_URL: z.string().url(),
  SENTRY_DSN: z.string().url().optional(),
  ADMIN_CLERK_USER_IDS: z.string().optional(),
  SUPPORT_EMAIL: z.string().email(),
});

export const env = envSchema.parse(process.env);

export type Env = z.infer<typeof envSchema>;
