import { pgTable, text, timestamp, varchar, decimal, jsonb, integer, boolean } from 'drizzle-orm/pg-core';
import { venueType } from '../enums';
import { businessAccounts } from './business-accounts';

export const businessVenues = pgTable('business_venues', {
  id: text('id').primaryKey(),
  businessAccountId: text('business_account_id')
    .notNull()
    .references(() => businessAccounts.id, { onDelete: 'cascade' }),

  name: varchar('name', { length: 255 }).notNull(),
  venueType: venueType('venue_type').notNull(),
  cuisine: varchar('cuisine', { length: 100 }),

  // Location
  address: text('address').notNull(),
  city: varchar('city', { length: 255 }).notNull(),
  postalCode: varchar('postal_code', { length: 10 }).notNull(),
  arrondissement: varchar('arrondissement', { length: 50 }),
  department: varchar('department', { length: 3 }),
  latitude: decimal('latitude', { precision: 10, scale: 7 }),
  longitude: decimal('longitude', { precision: 10, scale: 7 }),

  // Contact
  phone: varchar('phone', { length: 20 }),
  website: text('website'),
  instagramHandle: varchar('instagram_handle', { length: 255 }),

  // Description
  description: text('description'),
  tags: jsonb('tags').$type<string[]>(),

  // Metrics
  avgRating: decimal('avg_rating', { precision: 3, scale: 1 }),
  totalReviews: integer('total_reviews').notNull().default(0),

  // Subscription link (1 subscription per venue)
  subscriptionId: text('subscription_id'),

  isActive: boolean('is_active').notNull().default(true),

  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const venueImages = pgTable('venue_images', {
  id: text('id').primaryKey(),
  venueId: text('venue_id')
    .notNull()
    .references(() => businessVenues.id, { onDelete: 'cascade' }),
  url: text('url').notNull(),
  thumbnailUrl: text('thumbnail_url'),
  caption: text('caption'),
  displayOrder: integer('display_order').notNull().default(0),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});
