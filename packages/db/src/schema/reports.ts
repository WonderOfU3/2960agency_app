import { pgTable, text, timestamp, jsonb } from 'drizzle-orm/pg-core';
import { reportReason, reportStatus } from '../enums';
import { users } from './users';

export const reports = pgTable('reports', {
  id: text('id').primaryKey(),

  reportedByUserId: text('reported_by_user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),

  // What is being reported
  reportedUserId: text('reported_user_id').references(() => users.id, { onDelete: 'cascade' }),
  reportedCollabId: text('reported_collab_id'),
  reportedContentUrl: text('reported_content_url'),

  reason: reportReason('reason').notNull(),
  status: reportStatus('status').notNull().default('pending'),

  description: text('description'),
  evidence: jsonb('evidence').$type<{ urls?: string[]; notes?: string }>(),

  // Admin resolution
  resolvedByAdminId: text('resolved_by_admin_id').references(() => users.id),
  resolutionNotes: text('resolution_notes'),
  resolvedAt: timestamp('resolved_at'),

  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});
