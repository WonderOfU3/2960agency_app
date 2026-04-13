/**
 * Creator scoring system using Bayesian smoothing
 *
 * Score is 0-100, computed from:
 * - rating (0.35 weight)
 * - completion_rate (0.25 weight)
 * - punctuality (0.25 weight)
 * - delivery_speed (0.15 weight)
 */

export interface ScoringInput {
  avgRating: number; // 0-5
  totalCollabs: number;
  completedCollabs: number;
  punctualCollabs: number;
  onTimeDeliveries: number;
}

export const SCORING_WEIGHTS = {
  rating: 0.35,
  completionRate: 0.25,
  punctuality: 0.25,
  deliverySpeed: 0.15,
} as const;

// Bayesian prior parameters (smoothing)
const PRIOR_COLLABS = 5; // Equivalent number of "virtual" collabs
const PRIOR_RATING = 4.0; // Expected average rating
const PRIOR_COMPLETION_RATE = 0.85;
const PRIOR_PUNCTUALITY = 0.9;
const PRIOR_DELIVERY_SPEED = 0.8;

/**
 * Compute Bayesian-smoothed creator score (0-100)
 */
export function computeCreatorScore(input: ScoringInput): number {
  const { avgRating, totalCollabs, completedCollabs, punctualCollabs, onTimeDeliveries } = input;

  if (totalCollabs === 0) {
    return 0;
  }

  // Bayesian smoothing: combine observed data with prior
  const effectiveTotal = totalCollabs + PRIOR_COLLABS;

  // Rating component (normalize 0-5 to 0-100)
  const smoothedRating =
    ((avgRating * totalCollabs + PRIOR_RATING * PRIOR_COLLABS) / effectiveTotal / 5) * 100;

  // Completion rate
  const observedCompletionRate = completedCollabs / totalCollabs;
  const smoothedCompletionRate =
    ((observedCompletionRate * totalCollabs + PRIOR_COMPLETION_RATE * PRIOR_COLLABS) /
      effectiveTotal) *
    100;

  // Punctuality (of completed collabs)
  const observedPunctuality = completedCollabs > 0 ? punctualCollabs / completedCollabs : 0;
  const smoothedPunctuality =
    ((observedPunctuality * completedCollabs + PRIOR_PUNCTUALITY * PRIOR_COLLABS) /
      (completedCollabs + PRIOR_COLLABS)) *
    100;

  // Delivery speed (of completed collabs)
  const observedDeliverySpeed = completedCollabs > 0 ? onTimeDeliveries / completedCollabs : 0;
  const smoothedDeliverySpeed =
    ((observedDeliverySpeed * completedCollabs + PRIOR_DELIVERY_SPEED * PRIOR_COLLABS) /
      (completedCollabs + PRIOR_COLLABS)) *
    100;

  // Weighted average
  const score =
    smoothedRating * SCORING_WEIGHTS.rating +
    smoothedCompletionRate * SCORING_WEIGHTS.completionRate +
    smoothedPunctuality * SCORING_WEIGHTS.punctuality +
    smoothedDeliverySpeed * SCORING_WEIGHTS.deliverySpeed;

  return Math.round(score * 10) / 10; // Round to 1 decimal
}

/**
 * Get score tier label
 */
export function getScoreTier(score: number): 'excellent' | 'great' | 'good' | 'fair' | 'poor' {
  if (score >= 90) return 'excellent';
  if (score >= 75) return 'great';
  if (score >= 60) return 'good';
  if (score >= 40) return 'fair';
  return 'poor';
}
