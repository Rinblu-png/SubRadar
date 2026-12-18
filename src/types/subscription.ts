export type SubscriptionCategory =
  | 'ai'
  | 'entertainment'
  | 'cloud'
  | 'productivity'
  | 'other';

export type BillingCycle = 'weekly' | 'monthly' | 'yearly';

export type SubscriptionStatus =
  | 'active'
  | 'trial'
  | 'cancel_soon'
  | 'paused';

export type UrgencyTier =
  | 'overdue'
  | 'critical'
  | 'soon'
  | 'upcoming'
  | 'prepare'
  | 'safe'
  | 'paused';

export type AppView = 'radar' | 'calendar' | 'insights';

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface Subscription {
  id: string;
  name: string;
  provider: string;
  category: SubscriptionCategory;
  price: number;
  billingCycle: BillingCycle;
  nextBillingDate: string; // ISO YYYY-MM-DD
  status: SubscriptionStatus;
  paymentMethod: string;
  autoRenew: boolean;
  manageUrl?: string;
  notes?: string;
  brandColor: string;
  checklist: ChecklistItem[];
}

export interface AppPreset {
  id: string;
  name: string;
  provider: string;
  category: SubscriptionCategory;
  price: number;
  billingCycle: BillingCycle;
  brandColor: string;
  manageUrl: string;
  defaultChecklist: string[];
}
