export type Plan = 'pay_per_use' | 'basic' | 'active' | 'pro';
export type Addon = 'assist' | 'managed';
export type BillingInterval = 'monthly' | 'yearly';

export interface PlanConfig {
  id: Plan;
  name: string;
  monthlyPrice: number;
  yearlyPrice: number;
  includedCollabs: number | 'unlimited';
  extraCollabPrice: number;
  features: string[];
  allowsAddons: boolean;
}

export const PLANS: Record<Plan, PlanConfig> = {
  pay_per_use: {
    id: 'pay_per_use',
    name: 'Pay Per Use',
    monthlyPrice: 0,
    yearlyPrice: 0,
    includedCollabs: 0,
    extraCollabPrice: 35,
    features: ['No monthly commitment', 'Pay only when you collaborate'],
    allowsAddons: false,
  },
  basic: {
    id: 'basic',
    name: 'Basic',
    monthlyPrice: 29,
    yearlyPrice: 278.4, // -20%
    includedCollabs: 1,
    extraCollabPrice: 20,
    features: ['1 collab included per month', '€20 per additional collab'],
    allowsAddons: false,
  },
  active: {
    id: 'active',
    name: 'Active',
    monthlyPrice: 69,
    yearlyPrice: 662.4, // -20%
    includedCollabs: 4,
    extraCollabPrice: 12,
    features: ['4 collabs included per month', '€12 per additional collab'],
    allowsAddons: false,
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    monthlyPrice: 119,
    yearlyPrice: 1142.4, // -20%
    includedCollabs: 'unlimited',
    extraCollabPrice: 0,
    features: [
      'Unlimited collabs (fair use)',
      'Priority support',
      'Optional add-ons available',
    ],
    allowsAddons: true,
  },
};

export interface AddonConfig {
  id: Addon;
  name: string;
  monthlyPrice: number;
  description: string;
}

export const ADDONS: Record<Addon, AddonConfig> = {
  assist: {
    id: 'assist',
    name: 'Assist',
    monthlyPrice: 249,
    description: 'Dedicated account manager to help with creator relationships',
  },
  managed: {
    id: 'managed',
    name: 'Managed',
    monthlyPrice: 399,
    description: 'Full-service content management and creator coordination',
  },
};

export const TRIAL_DURATION_DAYS = 30;
export const TRIAL_INCLUDED_COLLABS = 3;
export const YEARLY_DISCOUNT_PERCENT = 20;
