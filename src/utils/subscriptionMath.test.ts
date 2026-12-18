import { describe, expect, it } from 'vitest';
import type { Subscription } from '../types/subscription';
import {
  advanceBillingDate,
  diffCalendarDays,
  generateIcsContent,
  getMonthCalendarOccurrences,
  getUrgencyTier,
  rollSubscriptionCycle,
  toMonthlyCost,
  toYearlyCost,
} from './subscriptionMath';

const baseSub: Subscription = {
  id: 'sub-1',
  name: 'ChatGPT Plus',
  provider: 'OpenAI',
  category: 'ai',
  price: 700,
  billingCycle: 'monthly',
  nextBillingDate: '2026-12-20',
  status: 'active',
  paymentMethod: 'KBank',
  autoRenew: true,
  brandColor: '#10a37f',
  checklist: [
    { id: '1', label: 'Check budget', done: true },
    { id: '2', label: 'Check card', done: false },
  ],
};

describe('subscriptionMath', () => {
  it('calculates calendar day differences accurately', () => {
    expect(diffCalendarDays('2026-12-18', '2026-12-18')).toBe(0);
    expect(diffCalendarDays('2026-12-21', '2026-12-18')).toBe(3);
    expect(diffCalendarDays('2026-12-15', '2026-12-18')).toBe(-3);
  });

  it('classifies urgency tiers correctly', () => {
    const today = '2026-12-18';
    expect(getUrgencyTier({ nextBillingDate: '2026-12-17', status: 'active' }, today)).toBe('overdue');
    expect(getUrgencyTier({ nextBillingDate: '2026-12-20', status: 'trial' }, today)).toBe('critical');
    expect(getUrgencyTier({ nextBillingDate: '2026-12-25', status: 'active' }, today)).toBe('soon');
    expect(getUrgencyTier({ nextBillingDate: '2027-01-01', status: 'cancel_soon' }, today)).toBe('upcoming');
    expect(getUrgencyTier({ nextBillingDate: '2027-01-10', status: 'active' }, today)).toBe('prepare');
    expect(getUrgencyTier({ nextBillingDate: '2027-02-01', status: 'active' }, today)).toBe('safe');
    expect(getUrgencyTier({ nextBillingDate: '2026-12-18', status: 'paused' }, today)).toBe('paused');
  });

  it('normalizes monthly and yearly costs', () => {
    expect(toMonthlyCost(700, 'monthly')).toBe(700);
    expect(toMonthlyCost(1200, 'yearly')).toBe(100);
    expect(toYearlyCost(700, 'monthly')).toBe(8400);
    expect(toYearlyCost(2099, 'yearly')).toBe(2099);
  });

  it('advances billing dates safely with end-of-month clamping', () => {
    expect(advanceBillingDate('2026-01-31', 'monthly')).toBe('2026-02-28');
    expect(advanceBillingDate('2024-02-29', 'yearly')).toBe('2025-02-28');
    expect(advanceBillingDate('2026-12-18', 'weekly')).toBe('2026-12-25');
  });

  it('rolls subscription cycle, resets checklist, and converts trial to active', () => {
    const rolled = rollSubscriptionCycle({ ...baseSub, status: 'trial' });
    expect(rolled.nextBillingDate).toBe('2027-01-20');
    expect(rolled.status).toBe('active');
    expect(rolled.checklist.every((item) => !item.done)).toBe(true);
  });

  it('projects monthly, yearly, and weekly occurrences onto a calendar month', () => {
    const subs: Subscription[] = [
      { ...baseSub, id: 'm1', billingCycle: 'monthly', nextBillingDate: '2026-01-31' },
      { ...baseSub, id: 'y1', billingCycle: 'yearly', nextBillingDate: '2026-02-14' },
      { ...baseSub, id: 'p1', status: 'paused', nextBillingDate: '2026-02-10' },
    ];
    const feb = getMonthCalendarOccurrences(subs, 2026, 1); // Feb 2026
    expect(feb.get(28)?.map((s) => s.id)).toEqual(['m1']);
    expect(feb.get(14)?.map((s) => s.id)).toEqual(['y1']);
    expect(feb.get(10)).toBeUndefined();
  });

  it('generates valid ICS calendar content', () => {
    const ics = generateIcsContent(baseSub);
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('DTSTART;VALUE=DATE:20261220');
    expect(ics).toContain('SUMMARY:ตัดรอบ ChatGPT Plus');
    expect(ics).toContain('END:VCALENDAR');
  });
});
