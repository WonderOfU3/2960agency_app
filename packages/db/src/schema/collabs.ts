import { pgTable, text, timestamp, integer, decimal, jsonb, boolean } from 'drizzle-orm/pg-core';
import { collabStatus, requestInitiator, deliverableKind, deliverableStatus, messageKind } from '../enums';
import { offers } from './offers';
import { offerVariants } from './offers';
import { creatorProfiles } from './creator-profiles';
import { businessVenues } from './business-venues';

export const collabs = pgTable('collabs', {
  id: text('id').primaryKey(),
  offerId: text('offer_id')
    .notNull()
    .references(() => offers.id, { onDelete: 'restrict' }),
  offerVariantId: text('offer_variant_id')
    .notNull()
    .references(() => offerVariants.id, { onDelete: 'restrict' }),
  creatorProfileId: text('creator_profile_id')
    .notNull()
    .references(() => creatorProfiles.id, { onDelete: 'cascade' }),
  venueId: text('venue_id')
    .notNull()
    .references(() => businessVenues.id, { onDelete: 'cascade' }),

  status: collabStatus('status').notNull().default('requested'),
  initiator: requestInitiator('initiator').notNull(),

  // Scheduled time
  scheduledDate: timestamp('scheduled_date').notNull(),
  scheduledStartTime: timestamp('scheduled_start_time').notNull(),
  scheduledEndTime: timestamp('scheduled_end_time').notNull(),

  // Party
  partySize: integer('party_size').notNull().default(1),

  // Content delivery
  contentDueDate: timestamp('content_due_date'),
  contentSubmittedAt: timestamp('content_submitted_at'),
  contentValidatedAt: timestamp('content_validated_at'),

  // Timing tracking
  occurredAt: timestamp('occurred_at'),
  isPunctual: boolean('is_punctual'),

  // Completion
  completedAt: timestamp('completed_at'),

  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),

  // State change timestamps
  acceptedAt: timestamp('accepted_at'),
  declinedAt: timestamp('declined_at'),
  canceledAt: timestamp('canceled_at'),
  expiredAt: timestamp('expired_at'),
});

export const collabCounterOffers = pgTable('collab_counter_offers', {
  id: text('id').primaryKey(),
  collabId: text('collab_id')
    .notNull()
    .references(() => collabs.id, { onDelete: 'cascade' }),

  proposedByRole: text('proposed_by_role').notNull(), // 'creator' | 'business'

  proposedDate: timestamp('proposed_date').notNull(),
  proposedStartTime: timestamp('proposed_start_time').notNull(),
  proposedEndTime: timestamp('proposed_end_time').notNull(),

  message: text('message'),

  isAccepted: boolean('is_accepted'),
  respondedAt: timestamp('responded_at'),

  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const collabDeliverables = pgTable('collab_deliverables', {
  id: text('id').primaryKey(),
  collabId: text('collab_id')
    .notNull()
    .references(() => collabs.id, { onDelete: 'cascade' }),

  kind: deliverableKind('kind').notNull(),
  status: deliverableStatus('status').notNull().default('pending'),

  // Content
  url: text('url'),
  thumbnailUrl: text('thumbnail_url'),
  caption: text('caption'),

  // Validation
  validatedAt: timestamp('validated_at'),
  rejectedAt: timestamp('rejected_at'),
  rejectionReason: text('rejection_reason'),

  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const collabMessages = pgTable('collab_messages', {
  id: text('id').primaryKey(),
  collabId: text('collab_id')
    .notNull()
    .references(() => collabs.id, { onDelete: 'cascade' }),

  senderRole: text('sender_role').notNull(), // 'creator' | 'business'
  kind: messageKind('kind').notNull(),

  content: text('content').notNull(),
  metadata: jsonb('metadata'),

  readByCreator: boolean('read_by_creator').notNull().default(false),
  readByBusiness: boolean('read_by_business').notNull().default(false),

  createdAt: timestamp('created_at').notNull().defaultNow(),
});
