import { pgEnum } from 'drizzle-orm/pg-core';

export const userRole = pgEnum('user_role', ['creator', 'business']);

export const locale = pgEnum('locale', ['fr', 'en']);

export const accountStatus = pgEnum('account_status', [
  'active',
  'suspended',
  'deleted',
  'pending_verification',
]);

export const creatorCategory = pgEnum('creator_category', ['ugc', 'influencer']);

export const platform = pgEnum('platform', [
  'instagram',
  'tiktok',
  'youtube',
  'twitter',
  'linkedin',
  'facebook',
]);

export const venueType = pgEnum('venue_type', [
  'restaurant',
  'coffee_shop',
  'bar',
  'brunch',
  'bakery',
  'other',
]);

export const plan = pgEnum('plan', ['pay_per_use', 'basic', 'active', 'pro']);

export const addon = pgEnum('addon', ['assist', 'managed']);

export const billingInterval = pgEnum('billing_interval', ['monthly', 'yearly']);

export const subscriptionStatus = pgEnum('subscription_status', [
  'trialing',
  'active',
  'past_due',
  'canceled',
  'unpaid',
]);

export const offerStatus = pgEnum('offer_status', ['draft', 'published', 'paused', 'closed']);

export const offerTarget = pgEnum('offer_target', ['ugc', 'influencer', 'both']);

export const slotPartOfDay = pgEnum('slot_part_of_day', ['morning', 'lunch', 'afternoon', 'evening']);

export const weekday = pgEnum('weekday', [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
]);

export const collabStatus = pgEnum('collab_status', [
  'requested',
  'counter_offered',
  'accepted',
  'declined',
  'awaiting_content',
  'content_submitted',
  'content_validated',
  'completed',
  'canceled',
  'expired',
  'disputed',
]);

export const requestInitiator = pgEnum('request_initiator', ['creator', 'business']);

export const deliverableKind = pgEnum('deliverable_kind', ['photo', 'video', 'post_link']);

export const deliverableStatus = pgEnum('deliverable_status', [
  'pending',
  'submitted',
  'validated',
  'rejected',
]);

export const messageKind = pgEnum('message_kind', ['text', 'system']);

export const notificationChannel = pgEnum('notification_channel', ['in_app', 'email', 'push']);

export const notificationType = pgEnum('notification_type', [
  'collab_request',
  'collab_accepted',
  'collab_declined',
  'collab_counter_offer',
  'collab_reminder_24h',
  'content_submitted',
  'content_validated',
  'content_rejected',
  'review_received',
  'message_received',
  'subscription_trial_ending',
  'subscription_renewed',
  'subscription_payment_failed',
]);

export const reportReason = pgEnum('report_reason', [
  'no_show',
  'inappropriate_content',
  'harassment',
  'fraud',
  'other',
]);

export const reportStatus = pgEnum('report_status', ['pending', 'investigating', 'resolved', 'dismissed']);

export const audienceTier = pgEnum('audience_tier', [
  'nano',
  'micro',
  'mid',
  'macro',
  'mega',
]);
