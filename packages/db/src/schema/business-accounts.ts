import { pgTable, text, timestamp, varchar } from 'drizzle-orm/pg-core';
import { users } from './users';

export const businessAccounts = pgTable('business_accounts', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' })
    .unique(),

  // Legal entity information
  companyName: varchar('company_name', { length: 255 }).notNull(),
  siret: varchar('siret', { length: 14 }),
  vatNumber: varchar('vat_number', { length: 20 }),

  // Billing address
  billingAddress: text('billing_address'),
  billingCity: varchar('billing_city', { length: 255 }),
  billingPostalCode: varchar('billing_postal_code', { length: 10 }),
  billingCountry: varchar('billing_country', { length: 2 }).notNull().default('FR'),

  // Stripe
  stripeCustomerId: varchar('stripe_customer_id', { length: 255 }),

  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});
