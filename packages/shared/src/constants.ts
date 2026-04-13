// Geographic
export const PARIS_ARRONDISSEMENTS = [
  '75001', '75002', '75003', '75004', '75005', '75006', '75007', '75008',
  '75009', '75010', '75011', '75012', '75013', '75014', '75015', '75016',
  '75017', '75018', '75019', '75020',
] as const;

export const IDF_DEPARTMENTS = [
  '75', // Paris
  '77', // Seine-et-Marne
  '78', // Yvelines
  '91', // Essonne
  '92', // Hauts-de-Seine
  '93', // Seine-Saint-Denis
  '94', // Val-de-Marne
  '95', // Val-d'Oise
] as const;

// Collab
export const DEFAULT_COLLAB_DURATION_MINUTES = 60;
export const DEFAULT_DELIVERY_WINDOW_DAYS = 5;
export const MIN_DELIVERY_WINDOW_DAYS = 2;
export const MAX_DELIVERY_WINDOW_DAYS = 7;
export const CANCELLATION_CUTOFF_HOURS = 24;

// Uploads
export const MAX_IMAGE_SIZE_MB = 25;
export const MAX_VIDEO_SIZE_MB = 500;
export const SIGNED_UPLOAD_URL_EXPIRY_SECONDS = 300; // 5 minutes

// Feed categories
export const FEED_CATEGORIES = [
  'new',
  'your_favorites',
  'authentic_restaurants',
  'concept_restaurants',
  'needs_help',
] as const;

export type FeedCategory = typeof FEED_CATEGORIES[number];

// Venue types
export const VENUE_TYPES = [
  'restaurant',
  'coffee_shop',
  'bar',
  'brunch',
  'bakery',
  'other',
] as const;

// Cuisine types (French-focused)
export const CUISINE_TYPES = [
  'french',
  'italian',
  'japanese',
  'asian',
  'mediterranean',
  'american',
  'healthy',
  'fusion',
  'traditional',
  'contemporary',
  'vegan',
  'vegetarian',
  'other',
] as const;

// Creator categories
export const CREATOR_CATEGORIES = ['ugc', 'influencer'] as const;
export type CreatorCategory = typeof CREATOR_CATEGORIES[number];

// Audience tiers
export const AUDIENCE_TIERS = {
  nano: { min: 0, max: 10000 },
  micro: { min: 10000, max: 100000 },
  mid: { min: 100000, max: 500000 },
  macro: { min: 500000, max: 1000000 },
  mega: { min: 1000000, max: Infinity },
} as const;
