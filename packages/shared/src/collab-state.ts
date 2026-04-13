import type { CollabStatus } from './types';

/**
 * Collab state machine transitions
 *
 * requested → accepted → awaiting_content → content_submitted → content_validated → completed
 *   ├→ counter_offered (auto-accept if offer.autoAcceptCounterOffers)
 *   ├→ declined
 *   ├→ canceled
 *   ├→ expired
 *   └→ disputed
 */

export const VALID_TRANSITIONS: Record<CollabStatus, CollabStatus[]> = {
  requested: ['accepted', 'counter_offered', 'declined', 'expired', 'canceled'],
  counter_offered: ['accepted', 'declined', 'expired'],
  accepted: ['awaiting_content', 'canceled', 'disputed'],
  declined: [],
  awaiting_content: ['content_submitted', 'disputed', 'canceled'],
  content_submitted: ['content_validated', 'awaiting_content', 'disputed'], // Can go back if rejected
  content_validated: ['completed'],
  completed: [],
  canceled: [],
  expired: [],
  disputed: ['completed', 'canceled'], // Admin can resolve
};

/**
 * Check if a transition is valid
 */
export function canTransition(from: CollabStatus, to: CollabStatus): boolean {
  return VALID_TRANSITIONS[from]?.includes(to) ?? false;
}

/**
 * Get terminal statuses (no further transitions)
 */
export function isTerminalStatus(status: CollabStatus): boolean {
  return VALID_TRANSITIONS[status]?.length === 0;
}

/**
 * Get statuses that count toward quota usage
 * (A collab counts when content is validated)
 */
export function countsTowardQuota(status: CollabStatus): boolean {
  return status === 'content_validated' || status === 'completed';
}

/**
 * Get active/in-progress statuses
 */
export const ACTIVE_STATUSES: CollabStatus[] = [
  'accepted',
  'awaiting_content',
  'content_submitted',
  'content_validated',
];

export const PENDING_STATUSES: CollabStatus[] = ['requested', 'counter_offered'];

export const TERMINAL_STATUSES: CollabStatus[] = [
  'completed',
  'declined',
  'canceled',
  'expired',
  'disputed',
];

/**
 * Check if collab can be canceled (not within 24h of scheduled time)
 */
export function canCancel(scheduledStartTime: Date): boolean {
  const now = new Date();
  const hoursUntilStart = (scheduledStartTime.getTime() - now.getTime()) / (1000 * 60 * 60);
  return hoursUntilStart >= 24;
}
