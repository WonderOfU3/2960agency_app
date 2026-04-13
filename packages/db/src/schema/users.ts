import { pgTable, text, timestamp, boolean, varchar } from 'drizzle-orm/pg-core';
import { userRole, locale, accountStatus } from '../enums';

export const users = pgTable('users', {
  id: text('id').primaryKey(),
  clerkUserId: varchar('clerk_user_id', { length: 255 }).notNull().unique(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  role: userRole('role').notNull(),
  locale: locale('locale').notNull().default('fr'),
  accountStatus: accountStatus('account_status').notNull().default('active'),
  isAdmin: boolean('is_admin').notNull().default(false),

  // GDPR flags
  hasAcceptedTerms: boolean('has_accepted_terms').notNull().default(false),
  termsAcceptedAt: timestamp('terms_accepted_at'),
  hasAcceptedPrivacy: boolean('has_accepted_privacy').notNull().default(false),
  privacyAcceptedAt: timestamp('privacy_accepted_at'),
  marketingOptIn: boolean('marketing_opt_in').notNull().default(false),

  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
  deletedAt: timestamp('deleted_at'),
});
