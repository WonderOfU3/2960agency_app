import { pgTable, text, timestamp, integer, decimal, jsonb, boolean } from 'drizzle-orm/pg-core';
import { plan, addon, billingInterval, subscriptionStatus } from '../enums';
import { businessVenues } from './business-venues';

export const subscriptions = pgTable('subscriptions', {
  id: text('id').primaryKey(),
  venueId: text('venue_id')
    .notNull()
    .references(() => businessVenues.id, { onDelete: 'cascade' })
    .unique(),

  // Stripe references
  stripeSubscriptionId: text('stripe_subscription_id').unique(),
  stripeCustomerId: text('stripe_customer_id').notNull(),

  // Plan details
  plan: plan('plan').notNull(),
  billingInterval: billingInterval('billing_interval').notNull(),
  addons: jsonb('addons').$type<string[]>().default([]),

  status: subscriptionStatus('status').notNull(),

  // Trial
  isTrialing: boolean('is_trialing').notNull().default(false),
  trialEndsAt: timestamp('trial_ends_at'),
  trialCollabsUsed: integer('trial_collabs_used').notNull().default(0),

  // Billing period tracking
  currentPeriodStart: timestamp('current_period_start').notNull(),
  currentPeriodEnd: timestamp('current_period_end').notNull(),
  currentPeriodCollabsUsed: integer('current_period_collabs_used').notNull().default(0),

  // Pricing
  monthlyPrice: decimal('monthly_price', { precision: 10, scale: 2 }).notNull(),
  yearlyDiscount: decimal('yearly_discount', { precision: 5, scale: 2 }),

  cancelAtPeriodEnd: boolean('cancel_at_period_end').notNull().default(false),
  canceledAt: timestamp('canceled_at'),

  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const invoices = pgTable('invoices', {
  id: text('id').primaryKey(),
  subscriptionId: text('subscription_id')
    .notNull()
    .references(() => subscriptions.id, { onDelete: 'cascade' }),

  stripeInvoiceId: text('stripe_invoice_id').notNull().unique(),
  stripePaymentIntentId: text('stripe_payment_intent_id'),

  amountDue: decimal('amount_due', { precision: 10, scale: 2 }).notNull(),
  amountPaid: decimal('amount_paid', { precision: 10, scale: 2 }).notNull(),
  currency: text('currency').notNull().default('eur'),

  status: text('status').notNull(), // 'draft' | 'open' | 'paid' | 'uncollectible' | 'void'

  hostedInvoiceUrl: text('hosted_invoice_url'),
  invoicePdfUrl: text('invoice_pdf_url'),

  periodStart: timestamp('period_start').notNull(),
  periodEnd: timestamp('period_end').notNull(),

  collabsIncluded: integer('collabs_included').notNull().default(0),
  extraCollabsCharged: integer('extra_collabs_charged').notNull().default(0),

  paidAt: timestamp('paid_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});
