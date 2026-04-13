import { pgTable, text, timestamp, integer, boolean, jsonb, decimal, time } from 'drizzle-orm/pg-core';
import { offerStatus, offerTarget, weekday, slotPartOfDay } from '../enums';
import { businessVenues } from './business-venues';

export const offers = pgTable('offers', {
  id: text('id').primaryKey(),
  venueId: text('venue_id')
    .notNull()
    .references(() => businessVenues.id, { onDelete: 'cascade' }),

  title: text('title').notNull(),
  description: text('description'),
  status: offerStatus('status').notNull().default('draft'),
  target: offerTarget('target').notNull(),

  // Party size
  minPartySize: integer('min_party_size').notNull().default(1),
  maxPartySize: integer('max_party_size').notNull().default(1),

  // Configuration
  sameDayAllowed: boolean('same_day_allowed').notNull().default(false),
  autoAcceptRequests: boolean('auto_accept_requests').notNull().default(false),
  autoAcceptCounterOffers: boolean('auto_accept_counter_offers').notNull().default(false),
  deliveryWindowDays: integer('delivery_window_days').notNull().default(5),

  // Validity
  validFrom: timestamp('valid_from'),
  validUntil: timestamp('valid_until'),

  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
  publishedAt: timestamp('published_at'),
  closedAt: timestamp('closed_at'),
});

export const offerVariants = pgTable('offer_variants', {
  id: text('id').primaryKey(),
  offerId: text('offer_id')
    .notNull()
    .references(() => offers.id, { onDelete: 'cascade' }),

  // UGC or Influencer specific
  targetCategory: text('target_category').notNull(), // 'ugc' | 'influencer'

  // Brief
  briefTitle: text('brief_title').notNull(),
  briefDescription: text('brief_description').notNull(),
  deliverables: jsonb('deliverables').$type<{
    kind: string;
    quantity: number;
    specifications?: string;
  }[]>(),

  // Requirements
  minFollowers: integer('min_followers'),
  maxFollowers: integer('max_followers'),
  requiredPlatforms: jsonb('required_platforms').$type<string[]>(),

  // Value
  estimatedValue: decimal('estimated_value', { precision: 10, scale: 2 }),

  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const offerSlots = pgTable('offer_slots', {
  id: text('id').primaryKey(),
  offerId: text('offer_id')
    .notNull()
    .references(() => offers.id, { onDelete: 'cascade' }),

  weekday: weekday('weekday').notNull(),
  startTime: time('start_time').notNull(),
  endTime: time('end_time').notNull(),
  partOfDay: slotPartOfDay('part_of_day').notNull(),

  capacity: integer('capacity').notNull().default(1), // Multiple creators per slot
  duration: integer('duration').notNull().default(60), // minutes

  isActive: boolean('is_active').notNull().default(true),

  createdAt: timestamp('created_at').notNull().defaultNow(),
});
