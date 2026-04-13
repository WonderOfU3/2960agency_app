import { pgTable, text, timestamp, decimal, jsonb, unique } from 'drizzle-orm/pg-core';
import { collabs } from './collabs';

export const reviews = pgTable(
  'reviews',
  {
    id: text('id').primaryKey(),
    collabId: text('collab_id')
      .notNull()
      .references(() => collabs.id, { onDelete: 'cascade' }),

    fromRole: text('from_role').notNull(), // 'creator' | 'business'

    // Rating 0.5 to 5.0 in steps of 0.5
    rating: decimal('rating', { precision: 3, scale: 1 }).notNull(),

    // Role-specific criteria stored as JSONB
    criteria: jsonb('criteria').$type<Record<string, number>>(),

    comment: text('comment'),

    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => ({
    // Ensure one review per role per collab
    uniqueCollabRole: unique().on(table.collabId, table.fromRole),
  })
);
