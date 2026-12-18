import type {
  BillingCycle,
  Subscription,
  UrgencyTier,
} from '../types/subscription';

const thbFormatter = new Intl.NumberFormat('th-TH', {
  style: 'currency',
  currency: 'THB',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const thbDecimalFormatter = new Intl.NumberFormat('th-TH', {
  style: 'currency',
  currency: 'THB',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const thaiShortDateFormatter = new Intl.DateTimeFormat('th-TH', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const thaiMonthYearFormatter = new Intl.DateTimeFormat('th-TH', {
  month: 'long',
  year: 'numeric',
});

export function formatTHB(amount: number, showDecimals = false): string {
  return showDecimals
    ? thbDecimalFormatter.format(amount)
    : thbFormatter.format(Math.round(amount));
}

export function formatThaiDate(isoDate: string): string {
  const date = parseISODate(isoDate);
  return thaiShortDateFormatter.format(date);
}

export function formatThaiMonthYear(year: number, monthIndex: number): string {
  return thaiMonthYearFormatter.format(new Date(year, monthIndex, 1));
}

export function toLocalISODate(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseISODate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(isoDate: string, days: number): string {
  const date = parseISODate(isoDate);
  date.setDate(date.getDate() + days);
  return toLocalISODate(date);
}

export function diffCalendarDays(targetIso: string, fromIso: string): number {
  const [ty, tm, td] = targetIso.split('-').map(Number);
  const [fy, fm, fd] = fromIso.split('-').map(Number);
  const targetUtc = Date.UTC(ty, tm - 1, td);
  const fromUtc = Date.UTC(fy, fm - 1, fd);
  return Math.round((targetUtc - fromUtc) / 86_400_000);
}

export function getUrgencyTier(
  sub: Pick<Subscription, 'nextBillingDate' | 'status'>,
  todayIso: string
): UrgencyTier {
  if (sub.status === 'paused') return 'paused';
  const daysLeft = diffCalendarDays(sub.nextBillingDate, todayIso);
  if (daysLeft < 0) return 'overdue';
  if (daysLeft <= 3) return 'critical';
  if (daysLeft <= 7) return 'soon';
  if (daysLeft <= 15) return 'upcoming';
  if (daysLeft <= 30) return 'prepare';
  return 'safe';
}

export function getDaysLeftLabel(daysLeft: number): string {
  if (daysLeft < 0) return `เลยกำหนด ${Math.abs(daysLeft)} วัน`;
  if (daysLeft === 0) return 'ตัดรอบวันนี้';
  if (daysLeft === 1) return 'พรุ่งนี้';
  return `อีก ${daysLeft} วัน`;
}

export function toMonthlyCost(price: number, cycle: BillingCycle): number {
  switch (cycle) {
    case 'weekly':
      return (price * 52) / 12;
    case 'monthly':
      return price;
    case 'yearly':
      return price / 12;
  }
}

export function toYearlyCost(price: number, cycle: BillingCycle): number {
  switch (cycle) {
    case 'weekly':
      return price * 52;
    case 'monthly':
      return price * 12;
    case 'yearly':
      return price;
  }
}

export function advanceBillingDate(isoDate: string, cycle: BillingCycle): string {
  const [year, month, day] = isoDate.split('-').map(Number);

  if (cycle === 'weekly') {
    return addDays(isoDate, 7);
  }

  if (cycle === 'monthly') {
    const nextMonthZeroBased = month; // current month (1-12) is next month in 0-based
    const targetYear = year + Math.floor(nextMonthZeroBased / 12);
    const targetMonth = nextMonthZeroBased % 12;
    const lastDayOfTargetMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
    const clampedDay = Math.min(day, lastDayOfTargetMonth);
    return toLocalISODate(new Date(targetYear, targetMonth, clampedDay));
  }

  // yearly
  const targetYear = year + 1;
  const targetMonth = month - 1;
  const lastDayOfTargetMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
  const clampedDay = Math.min(day, lastDayOfTargetMonth);
  return toLocalISODate(new Date(targetYear, targetMonth, clampedDay));
}

export function rollSubscriptionCycle(sub: Subscription): Subscription {
  return {
    ...sub,
    nextBillingDate: advanceBillingDate(sub.nextBillingDate, sub.billingCycle),
    status: sub.status === 'trial' ? 'active' : sub.status,
    checklist: sub.checklist.map((item) => ({ ...item, done: false })),
  };
}

export interface CalendarOccurrence {
  dateIso: string;
  dayOfMonth: number;
  subscription: Subscription;
}

/**
 * Projects active/trial/cancel_soon subscriptions onto a given calendar month.
 */
export function getMonthCalendarOccurrences(
  subscriptions: Subscription[],
  year: number,
  monthIndex: number
): Map<number, Subscription[]> {
  const byDay = new Map<number, Subscription[]>();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const monthStartIso = toLocalISODate(new Date(year, monthIndex, 1));
  const monthEndIso = toLocalISODate(new Date(year, monthIndex, daysInMonth));

  const addOccurrence = (day: number, sub: Subscription) => {
    const existing = byDay.get(day);
    if (existing) {
      if (!existing.some((item) => item.id === sub.id)) {
        existing.push(sub);
      }
    } else {
      byDay.set(day, [sub]);
    }
  };

  for (const sub of subscriptions) {
    if (sub.status === 'paused') continue;

    const [subYear, subMonth, subDay] = sub.nextBillingDate.split('-').map(Number);

    if (sub.billingCycle === 'monthly') {
      const clampedDay = Math.min(subDay, daysInMonth);
      addOccurrence(clampedDay, sub);
    } else if (sub.billingCycle === 'yearly') {
      if (subMonth - 1 === monthIndex) {
        const clampedDay = Math.min(subDay, daysInMonth);
        addOccurrence(clampedDay, sub);
      }
    } else if (sub.billingCycle === 'weekly') {
      const baseDelta = diffCalendarDays(monthStartIso, sub.nextBillingDate);
      const remainder = ((baseDelta % 7) + 7) % 7;
      let cursorIso =
        remainder === 0 ? monthStartIso : addDays(monthStartIso, 7 - remainder);
      // Avoid unused var warning by using subYear safely
      void subYear;
      while (cursorIso <= monthEndIso) {
        const day = Number(cursorIso.split('-')[2]);
        addOccurrence(day, sub);
        cursorIso = addDays(cursorIso, 7);
      }
    }
  }

  return byDay;
}

export function generateIcsContent(sub: Subscription): string {
  const dtStart = sub.nextBillingDate.replace(/-/g, '');
  const dtEnd = addDays(sub.nextBillingDate, 1).replace(/-/g, '');
  const uid = `${sub.id}-${dtStart}@subradar.local`;
  const checklistText = sub.checklist
    .map((item) => `${item.done ? '[x]' : '[ ]'} ${item.label}`)
    .join('\\n');
  const description = [
    `ยอดตัดรอบ: ${formatTHB(sub.price)}`,
    `ช่องทางชำระเงิน: ${sub.paymentMethod}`,
    checklistText ? `Checklist:\\n${checklistText}` : '',
  ]
    .filter(Boolean)
    .join('\\n');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SubRadar//Subscription Renewal Radar//TH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTART;VALUE=DATE:${dtStart}`,
    `DTEND;VALUE=DATE:${dtEnd}`,
    `SUMMARY:ตัดรอบ ${sub.name} (${formatTHB(sub.price)})`,
    `DESCRIPTION:${description}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    `DESCRIPTION:พรุ่งนี้ครบกำหนดตัดรอบ ${sub.name}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
