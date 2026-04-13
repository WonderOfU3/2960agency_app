import Stripe from 'stripe';
import { env } from '@/env';

export const stripe = new Stripe(env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-11-20.acacia',
  typescript: true,
});

export const STRIPE_PRICES = {
  basic: {
    monthly: env.STRIPE_PRICE_BASIC_MONTHLY,
    yearly: env.STRIPE_PRICE_BASIC_YEARLY,
  },
  active: {
    monthly: env.STRIPE_PRICE_ACTIVE_MONTHLY,
    yearly: env.STRIPE_PRICE_ACTIVE_YEARLY,
  },
  pro: {
    monthly: env.STRIPE_PRICE_PRO_MONTHLY,
    yearly: env.STRIPE_PRICE_PRO_YEARLY,
  },
  addons: {
    assist: env.STRIPE_PRICE_ADDON_ASSIST,
    managed: env.STRIPE_PRICE_ADDON_MANAGED,
  },
  payPerCollab: env.STRIPE_PRICE_PAY_PER_COLLAB,
} as const;
