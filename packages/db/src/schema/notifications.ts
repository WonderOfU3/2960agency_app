import { pgTable, text, timestamp, boolean, jsonb, unique } from 'drizzle-orm/pg-core';
import { notificationChannel, notificationType } from '../enums';
import { users } from './users';

export const notifications = pgTable('notifications', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),

  type: notificationType('type').notNull(),
  channel: notificationChannel('channel').notNull(),

  title: text('title').notNull(),
  body: text('body').notNull(),

  // Optional link/action data
  actionUrl: text('action_url'),
  metadata: jsonb('metadata'),

  isRead: boolean('is_read').notNull().default(false),
  readAt: timestamp('read_at'),

  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const notificationPreferences = pgTable(
  'notification_preferences',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),

    type: notificationType('type').notNull(),
    channel: notificationChannel('channel').notNull(),

    isEnabled: boolean('is_enabled').notNull().default(true),

    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => ({
    // One preference per user/type/channel
    uniqueUserTypeChannel: unique().on(table.userId, table.type, table.channel),
  })
);

export const pushTokens = pgTable('push_tokens', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),

  token: text('token').notNull(),
  deviceId: text('device_id'),
  platform: text('platform').notNull(), // 'ios' | 'android'

  isActive: boolean('is_active').notNull().default(true),

  createdAt: timestamp('created_at').notNull().defaultNow(),
  lastUsedAt: timestamp('last_used_at').notNull().defaultNow(),
});
