export type UserRole = 'creator' | 'business';
export type Locale = 'fr' | 'en';
export type AccountStatus = 'active' | 'suspended' | 'deleted' | 'pending_verification';

export type CollabStatus =
  | 'requested'
  | 'counter_offered'
  | 'accepted'
  | 'declined'
  | 'awaiting_content'
  | 'content_submitted'
  | 'content_validated'
  | 'completed'
  | 'canceled'
  | 'expired'
  | 'disputed';

export type OfferStatus = 'draft' | 'published' | 'paused' | 'closed';
export type OfferTarget = 'ugc' | 'influencer' | 'both';

export type DeliverableKind = 'photo' | 'video' | 'post_link';
export type DeliverableStatus = 'pending' | 'submitted' | 'validated' | 'rejected';

export type MessageKind = 'text' | 'system';

export type NotificationChannel = 'in_app' | 'email' | 'push';
export type NotificationType =
  | 'collab_request'
  | 'collab_accepted'
  | 'collab_declined'
  | 'collab_counter_offer'
  | 'collab_reminder_24h'
  | 'content_submitted'
  | 'content_validated'
  | 'content_rejected'
  | 'review_received'
  | 'message_received'
  | 'subscription_trial_ending'
  | 'subscription_renewed'
  | 'subscription_payment_failed';

export type ReportReason = 'no_show' | 'inappropriate_content' | 'harassment' | 'fraud' | 'other';
export type ReportStatus = 'pending' | 'investigating' | 'resolved' | 'dismissed';

export type Platform = 'instagram' | 'tiktok' | 'youtube' | 'twitter' | 'linkedin' | 'facebook';

export type SlotPartOfDay = 'morning' | 'lunch' | 'afternoon' | 'evening';
export type Weekday = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

export type SubscriptionStatus = 'trialing' | 'active' | 'past_due' | 'canceled' | 'unpaid';

// Utility types
export type WithTimestamps<T> = T & {
  createdAt: Date;
  updatedAt: Date;
};

export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
};
