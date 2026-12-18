import {
  AlertCircle,
  Clock,
  PauseCircle,
  Scissors,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { CATEGORY_META, STATUS_LABELS } from '../data/presets';
import type {
  SubscriptionCategory,
  SubscriptionStatus,
  UrgencyTier,
} from '../types/subscription';
import { getDaysLeftLabel } from '../utils/subscriptionMath';

export function AppMonogram({
  name,
  brandColor,
  size = 'md',
}: {
  name: string;
  brandColor: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');

  const sizeClass =
    size === 'sm'
      ? 'h-8 w-8 text-xs rounded-lg'
      : size === 'lg'
        ? 'h-12 w-12 text-base rounded-xl'
        : 'h-10 w-10 text-sm rounded-xl';

  return (
    <div
      translate="no"
      aria-hidden="true"
      className={`${sizeClass} shrink-0 flex items-center justify-center font-semibold text-white shadow-xs`}
      style={{ backgroundColor: brandColor }}
    >
      {initials || 'S'}
    </div>
  );
}

const URGENCY_STYLES: Record<UrgencyTier, { badge: string }> = {
  overdue: {
    badge: 'bg-[#FBE7E2] text-[#8F2420] border-[#DFADA4]',
  },
  critical: {
    badge: 'bg-[#FBE7E2] text-[#8F2420] border-[#DFADA4]',
  },
  soon: {
    badge: 'bg-canvas text-chestnut-hover border-[#C9A682]',
  },
  upcoming: {
    badge: 'bg-[#F5E9D6] text-chestnut border-[#D4B896]',
  },
  prepare: {
    badge: 'bg-[#E5ECEE] text-navy border-[#B8C7D0]',
  },
  safe: {
    badge: 'bg-[#E4EBE0] text-[#284B32] border-[#BDCBB7]',
  },
  paused: {
    badge: 'bg-sage/60 text-ink-muted border-sage-strong',
  },
};

export function UrgencyBadge({
  tier,
  daysLeft,
}: {
  tier: UrgencyTier;
  daysLeft: number;
}) {
  const style = URGENCY_STYLES[tier];
  const text = tier === 'paused' ? 'หยุดพัก' : getDaysLeftLabel(daysLeft);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap tabular-nums ${style.badge}`}
    >
      {tier === 'overdue' || tier === 'critical' ? (
        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      ) : tier === 'paused' ? (
        <PauseCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      ) : tier === 'safe' ? (
        <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      {text}
    </span>
  );
}

export function StatusPill({ status }: { status: SubscriptionStatus }) {
  if (status === 'active') return null;

  if (status === 'trial') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-chestnut/30 bg-chestnut/12 px-2 py-0.5 text-xs font-medium text-chestnut-hover whitespace-nowrap">
        <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
        {STATUS_LABELS.trial}
      </span>
    );
  }

  if (status === 'cancel_soon') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-[#DFADA4] bg-[#FBE7E2] px-2 py-0.5 text-xs font-medium text-[#8F2420] whitespace-nowrap">
        <Scissors className="h-3 w-3 shrink-0" aria-hidden="true" />
        {STATUS_LABELS.cancel_soon}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-sage-strong bg-sage/60 px-2 py-0.5 text-xs font-medium text-ink-muted whitespace-nowrap">
      <PauseCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
      {STATUS_LABELS.paused}
    </span>
  );
}

export function CategoryPill({ category }: { category: SubscriptionCategory }) {
  const meta = CATEGORY_META[category];
  return (
    <span className="inline-flex items-center rounded-md border border-sage bg-canvas/70 px-2 py-0.5 text-xs font-medium text-navy whitespace-nowrap">
      {meta.label}
    </span>
  );
}
