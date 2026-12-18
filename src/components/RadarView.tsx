import { useMemo, useState } from 'react';
import { CheckSquare, ChevronRight, Search } from 'lucide-react';
import { CYCLE_SHORT_LABELS } from '../data/presets';
import { useSubscriptions } from '../context/SubscriptionContext';
import {
  diffCalendarDays,
  formatTHB,
  formatThaiDate,
  getUrgencyTier,
} from '../utils/subscriptionMath';
import { AppMonogram, StatusPill, UrgencyBadge } from './badges';

type FilterTab = 'all' | 'urgent7' | 'attention' | 'paused';

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'urgent7', label: 'ด่วน ≤7 วัน' },
  { id: 'attention', label: 'ทดลองใช้ / ยกเลิก' },
  { id: 'paused', label: 'หยุดพัก' },
];

export function RadarView({
  onOpenAddModal,
}: {
  onOpenAddModal: () => void;
}) {
  const {
    state: { subscriptions, todayIso, selectedId },
    meta: { metrics },
    actions: { selectSubscription },
  } = useSubscriptions();

  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const tabCounts = useMemo(() => {
    const counts: Record<FilterTab, number> = {
      all: subscriptions.length,
      urgent7: 0,
      attention: 0,
      paused: 0,
    };

    for (const sub of subscriptions) {
      if (sub.status === 'paused') {
        counts.paused += 1;
        continue;
      }
      const days = diffCalendarDays(sub.nextBillingDate, todayIso);
      if (days <= 7) counts.urgent7 += 1;
      if (sub.status === 'trial' || sub.status === 'cancel_soon') {
        counts.attention += 1;
      }
    }
    return counts;
  }, [subscriptions, todayIso]);

  const filteredSubscriptions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return subscriptions
      .filter((sub) => {
        if (query) {
          const text =
            `${sub.name} ${sub.provider} ${sub.paymentMethod}`.toLowerCase();
          if (!text.includes(query)) return false;
        }
        if (activeTab === 'all') return true;
        if (activeTab === 'paused') return sub.status === 'paused';
        if (sub.status === 'paused') return false;
        if (activeTab === 'urgent7') {
          return diffCalendarDays(sub.nextBillingDate, todayIso) <= 7;
        }
        return sub.status === 'trial' || sub.status === 'cancel_soon';
      })
      .toSorted((a, b) => {
        if (a.status === 'paused' && b.status !== 'paused') return 1;
        if (a.status !== 'paused' && b.status === 'paused') return -1;
        return (
          diffCalendarDays(a.nextBillingDate, todayIso) -
          diffCalendarDays(b.nextBillingDate, todayIso)
        );
      });
  }, [subscriptions, activeTab, searchQuery, todayIso]);

  return (
    <div className="space-y-5">
      {/* 3-stat compact summary */}
      <section
        aria-label="สรุปค่าใช้จ่าย"
        className="grid grid-cols-1 gap-3 sm:grid-cols-3"
      >
        <div className="rounded-xl border border-sage bg-surface px-4 py-3.5 shadow-2xs">
          <p className="text-xs font-medium text-ink-soft">ยอดจ่ายเฉลี่ยต่อเดือน</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-navy tabular-nums">
            {formatTHB(metrics.monthlyTotal)}
          </p>
          <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
            ประมาณ {formatTHB(metrics.yearlyTotal)}/ปี · {metrics.activeCount} รายการ
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('urgent7')}
          className="rounded-xl border border-chestnut/35 bg-surface px-4 py-3.5 text-left shadow-2xs transition-colors duration-150 hover:border-chestnut hover:bg-surface-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chestnut"
        >
          <p className="text-xs font-medium text-chestnut">กำลังจะตัดใน 7 วัน</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-navy tabular-nums">
            {formatTHB(metrics.dueIn7DaysTotal)}
          </p>
          <p className="mt-0.5 text-xs text-chestnut-hover tabular-nums">
            {metrics.dueIn7DaysCount} รายการใกล้ถึงกำหนด
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('attention')}
          className="rounded-xl border border-sage-strong bg-sage/45 px-4 py-3.5 text-left shadow-2xs transition-colors duration-150 hover:bg-sage/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
        >
          <p className="text-xs font-medium text-navy">ต้องตัดสินใจก่อนตัดรอบ</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-navy tabular-nums">
            {metrics.trialCount + metrics.cancelSoonCount} รายการ
          </p>
          <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
            ทดลองใช้ {metrics.trialCount} · เตรียมยกเลิก {metrics.cancelSoonCount}
          </p>
        </button>
      </section>

      {/* Single-row filter + search */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy ${
                  active
                    ? 'border-navy bg-navy text-canvas'
                    : 'border-sage-strong bg-surface text-navy hover:border-chestnut/50 hover:bg-surface-soft'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`tabular-nums ${
                    active ? 'text-canvas/80' : 'text-ink-soft'
                  }`}
                >
                  {tabCounts[tab.id]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <label htmlFor="radar-search" className="sr-only">
            ค้นหาแพ็กเกจ
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
            aria-hidden="true"
          />
          <input
            id="radar-search"
            name="search"
            type="search"
            autoComplete="off"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาแอปหรือช่องทางจ่าย…"
            className="w-full rounded-lg border border-sage-strong bg-surface py-1.5 pl-9 pr-3 text-sm text-navy placeholder:text-ink-soft/75 transition-colors duration-150 focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/15"
          />
        </div>
      </div>

      {/* Unified clean list */}
      <section aria-label="รายการแพ็กเกจทั้งหมด">
        {filteredSubscriptions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-sage-strong bg-surface px-6 py-12 text-center">
            <p className="text-sm font-medium text-navy">
              ไม่พบรายการในตัวกรองนี้
            </p>
            <div className="mt-3 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('all');
                  setSearchQuery('');
                }}
                className="rounded-lg border border-sage-strong bg-surface px-3 py-1.5 text-sm font-medium text-navy hover:bg-surface-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
              >
                แสดงทั้งหมด
              </button>
              <button
                type="button"
                onClick={onOpenAddModal}
                className="rounded-lg bg-navy px-3 py-1.5 text-sm font-medium text-canvas hover:bg-navy-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
              >
                เพิ่มแพ็กเกจ
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-sage bg-surface shadow-2xs divide-y divide-sage/75">
            {filteredSubscriptions.map((sub) => {
              const daysLeft = diffCalendarDays(sub.nextBillingDate, todayIso);
              const tier = getUrgencyTier(sub, todayIso);
              const doneCount = sub.checklist.filter((c) => c.done).length;
              const isSelected = selectedId === sub.id;

              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => selectSubscription(sub.id)}
                  className={`group flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-navy ${
                    isSelected ? 'bg-sage/40' : 'hover:bg-surface-soft/80'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <AppMonogram name={sub.name} brandColor={sub.brandColor} />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          translate="no"
                          className="truncate text-sm font-semibold text-navy"
                        >
                          {sub.name}
                        </span>
                        <StatusPill status={sub.status} />
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-ink-muted">
                        <span className="tabular-nums">
                          {formatThaiDate(sub.nextBillingDate)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{sub.paymentMethod}</span>
                        {sub.checklist.length > 0 ? (
                          <>
                            <span aria-hidden="true" className="hidden sm:inline">
                              ·
                            </span>
                            <span className="hidden items-center gap-1 tabular-nums sm:inline-flex">
                              <CheckSquare
                                className={`h-3 w-3 ${
                                  doneCount === sub.checklist.length
                                    ? 'text-chestnut'
                                    : 'text-ink-soft'
                                }`}
                                aria-hidden="true"
                              />
                              {doneCount}/{sub.checklist.length}
                            </span>
                          </>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-sm font-semibold text-navy tabular-nums">
                        {formatTHB(sub.price)}
                        <span className="text-xs font-normal text-ink-soft">
                          {CYCLE_SHORT_LABELS[sub.billingCycle]}
                        </span>
                      </span>
                      <UrgencyBadge tier={tier} daysLeft={daysLeft} />
                    </div>
                    <ChevronRight
                      className="h-4 w-4 text-ink-soft/60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-navy"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
