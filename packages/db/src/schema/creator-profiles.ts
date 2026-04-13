import { pgTable, text, timestamp, integer, decimal, jsonb, varchar } from 'drizzle-orm/pg-core';
import { creatorCategory, audienceTier } from '../enums';
import { users } from './users';

export const creatorProfiles = pgTable('creator_profiles', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' })
    .unique(),

  category: creatorCategory('category').notNull(),
  bio: text('bio'),
  profileImageUrl: text('profile_image_url'),

  // Audience metrics
  totalFollowers: integer('total_followers').notNull().default(0),
  audienceTier: audienceTier('audience_tier'),

  // Location (Île-de-France)
  preferredArrondissements: jsonb('preferred_arrondissements').$type<string[]>(),

  // Scoring (0-100, Bayesian smoothed)
  score: decimal('score', { precision: 5, scale: 2 }).default('0'),
  totalCollabs: integer('total_collabs').notNull().default(0),
  completedCollabs: integer('completed_collabs').notNull().default(0),
  avgRating: decimal('avg_rating', { precision: 3, scale: 1 }),

  // Preferences
  cuisinePreferences: jsonb('cuisine_preferences').$type<string[]>(),
  venueTypePreferences: jsonb('venue_type_preferences').$type<string[]>(),

  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const creatorPlatformLinks = pgTable('creator_platform_links', {
  id: text('id').primaryKey(),
  creatorProfileId: text('creator_profile_id')
    .notNull()
    .references(() => creatorProfiles.id, { onDelete: 'cascade' }),
  platform: text('platform').notNull(),
  handle: varchar('handle', { length: 255 }).notNull(),
  url: text('url').notNull(),
  followerCount: integer('follower_count'),
  isVerified: boolean('is_verified').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const creatorSamples = pgTable('creator_samples', {
  id: text('id').primaryKey(),
  creatorProfileId: text('creator_profile_id')
    .notNull()
    .references(() => creatorProfiles.id, { onDelete: 'cascade' }),
  url: text('url').notNull(),
  thumbnailUrl: text('thumbnail_url'),
  caption: text('caption'),
  mediaType: varchar('media_type', { length: 50 }).notNull(), // 'photo' | 'video'
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const creatorAvailability = pgTable('creator_availability', {
  id: text('id').primaryKey(),
  creatorProfileId: text('creator_profile_id')
    .notNull()
    .references(() => creatorProfiles.id, { onDelete: 'cascade' }),

  // Recurring weekly availability
  weeklySlots: jsonb('weekly_slots').$type<{
    weekday: string;
    startTime: string;
    endTime: string;
  }[]>(),

  // Blocked dates
  blockedDates: jsonb('blocked_dates').$type<string[]>(),

  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});
