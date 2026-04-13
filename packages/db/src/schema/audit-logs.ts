import { pgTable, text, timestamp, jsonb } from 'drizzle-orm/pg-core';
import { users } from './users';

export const auditLogs = pgTable('audit_logs', {
  id: text('id').primaryKey(),

  actorUserId: text('actor_user_id').references(() => users.id, { onDelete: 'set null' }),

  action: text('action').notNull(), // e.g., 'user.suspended', 'creator.verified', 'report.resolved'
  resource: text('resource').notNull(), // e.g., 'user', 'collab', 'report'
  resourceId: text('resource_id'),

  changes: jsonb('changes').$type<{
    before?: Record<string, unknown>;
    after?: Record<string, unknown>;
  }>(),

  metadata: jsonb('metadata'),

  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),

  createdAt: timestamp('created_at').notNull().defaultNow(),
});
