import { useMemo } from 'react';
import { CreditCard, PiggyBank, Scissors, Wallet } from 'lucide-react';
import { CATEGORY_META } from '../data/presets';
import { useSubscriptions } from '../context/SubscriptionContext';
import type { SubscriptionCategory } from '../types/subscription';
import { formatTHB, toMonthlyCost } from '../utils/subscriptionMath';
import { AppMonogram } from './badges';

const CATEGORY_THEME_COLORS: Record<SubscriptionCategory, string> = {
  ai: '#0A2947',
  entertainment: '#8B5E3C',
  productivity: '#496A73',
  cloud: '#6E7F5E',
  other: '#8E8B78',
};

export function InsightsView() {
  const {
    state: { subscriptions },
    meta: { metrics },
    actions: { selectSubscription },
  } = useSubscriptions();

  const categoryBreakdown = useMemo(() => {
    const totals = new Map<
      SubscriptionCategory,
      { monthly: number; count: number }
    >();

    for (const sub of subscriptions) {
      if (sub.status === 'paused') continue;
      const monthly = toMonthlyCost(sub.price, sub.billingCycle);
      const prev = totals.get(sub.category) ?? { monthly: 0, count: 0 };
      totals.set(sub.category, {
        monthly: prev.monthly + monthly,
        count: prev.count + 1,
      });
    }

    return Array.from(totals.entries())
      .map(([category, data]) => ({
        category,
        ...data,
        share:
          metrics.monthlyTotal > 0
            ? (data.monthly / metrics.monthlyTotal) * 100
            : 0,
      }))
      .toSorted((a, b) => b.monthly - a.monthly);
  }, [subscriptions, metrics.monthlyTotal]);

  const paymentMethodBreakdown = useMemo(() => {
    const totals = new Map<string, { monthly: number; count: number }>();

    for (const sub of subscriptions) {
      if (sub.status === 'paused') continue;
      const monthly = toMonthlyCost(sub.price, sub.billingCycle);
      const prev = totals.get(sub.paymentMethod) ?? { monthly: 0, count: 0 };
      totals.set(sub.paymentMethod, {
        monthly: prev.monthly + monthly,
        count: prev.count + 1,
      });
    }

    return Array.from(totals.entries())
      .map(([method, data]) => ({ method, ...data }))
      .toSorted((a, b) => b.monthly - a.monthly);
  }, [subscriptions]);

  const cancelSoonItems = useMemo(
    () => subscriptions.filter((sub) => sub.status === 'cancel_soon'),
    [subscriptions]
  );

  return (
    <div className="space-y-5">
      {/* Savings Callout */}
      <section
        aria-label="โอกาสประหยัดค่าใช้จ่าย"
        className="rounded-xl border border-sage-strong bg-sage/55 p-5 shadow-2xs"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy text-canvas">
              <PiggyBank className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-navy">
                ยอดเงินที่ประหยัดได้จากรายการเตรียมยกเลิก
              </h2>
              <p className="mt-0.5 text-sm text-ink-muted">
                {cancelSoonItems.length > 0
                  ? `คุณมี ${cancelSoonItems.length} รายการที่ตั้งสถานะ “เตรียมยกเลิก” หากยกเลิกก่อนรอบหน้าจะประหยัดได้ทันที`
                  : 'ยังไม่มีรายการที่ตั้งสถานะเตรียมยกเลิก'}
              </p>
            </div>
          </div>

          <div className="flex items-baseline gap-4 tabular-nums sm:text-right">
            <div>
              <p className="text-xs font-medium text-ink-soft">ประหยัด/เดือน</p>
              <p className="text-2xl font-semibold text-navy">
                {formatTHB(metrics.cancelSoonMonthlySavings)}
              </p>
            </div>
            <div className="border-l border-sage-strong pl-4">
              <p className="text-xs font-medium text-ink-soft">ประหยัด/ปี</p>
              <p className="text-xl font-semibold text-chestnut">
                {formatTHB(metrics.cancelSoonMonthlySavings * 12)}
              </p>
            </div>
          </div>
        </div>

        {cancelSoonItems.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {cancelSoonItems.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => selectSubscription(sub.id)}
                className="flex items-center justify-between gap-3 rounded-lg border border-sage-strong bg-surface px-3.5 py-2.5 text-left transition-colors duration-150 hover:border-chestnut/60 hover:bg-surface-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <AppMonogram
                    name={sub.name}
                    brandColor={sub.brandColor}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p
                      translate="no"
                      className="truncate text-sm font-medium text-navy"
                    >
                      {sub.name}
                    </p>
                    <p className="text-xs text-ink-muted">{sub.paymentMethod}</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-chestnut tabular-nums">
                  <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
                  {formatTHB(toMonthlyCost(sub.price, sub.billingCycle))}/ด.
                </span>
              </button>
            ))}
          </div>
        ) : null}
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Category Breakdown */}
        <section
          aria-label="ค่าใช้จ่ายแยกตามหมวดหมู่"
          className="rounded-xl border border-sage bg-surface p-5 shadow-2xs"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-navy">
              สัดส่วนค่าใช้จ่ายตามหมวดหมู่
            </h2>
            <span className="text-xs font-medium text-ink-soft tabular-nums">
              รวม {formatTHB(metrics.monthlyTotal)}/เดือน
            </span>
          </div>

          {categoryBreakdown.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-muted">
              ยังไม่มีข้อมูลค่าใช้จ่ายที่ใช้งานอยู่
            </p>
          ) : (
            <div className="mt-5 space-y-4">
              {categoryBreakdown.map(({ category, monthly, count, share }) => {
                const meta = CATEGORY_META[category];
                const barColor = CATEGORY_THEME_COLORS[category];
                return (
                  <div key={category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: barColor }}
                        />
                        <span className="font-medium text-navy">
                          {meta.label}
                        </span>
                        <span className="text-xs text-ink-muted tabular-nums">
                          ({count})
                        </span>
                      </div>
                      <div className="text-right tabular-nums">
                        <span className="font-semibold text-navy">
                          {formatTHB(monthly)}
                        </span>
                        <span className="ml-1.5 text-xs text-ink-soft">
                          {Math.round(share)}%
                        </span>
                      </div>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-sage/60">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(share, 3)}%`,
                          backgroundColor: barColor,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Payment Method Breakdown */}
        <section
          aria-label="ยอดตัดเงินตามช่องทางชำระเงิน"
          className="rounded-xl border border-sage bg-surface p-5 shadow-2xs"
        >
          <div className="flex items-center gap-2">
            <Wallet className="h-4 w-4 text-chestnut" aria-hidden="true" />
            <h2 className="text-base font-semibold text-navy">
              ยอดเงินที่ต้องเตรียมในแต่ละบัตร / วอลเล็ต
            </h2>
          </div>
          <p className="mt-1 text-xs text-ink-muted">
            สรุปยอดเฉลี่ยต่อเดือนแยกตามช่องทางที่ผูกตัดเงินไว้
          </p>

          {paymentMethodBreakdown.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-muted">
              ยังไม่มีช่องทางชำระเงินที่ใช้งานอยู่
            </p>
          ) : (
            <div className="mt-4 divide-y divide-sage/75">
              {paymentMethodBreakdown.map(({ method, monthly, count }) => (
                <div
                  key={method}
                  className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sage/60 text-navy">
                      <CreditCard className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-navy">
                        {method}
                      </p>
                      <p className="text-xs text-ink-muted tabular-nums">
                        {count} แพ็กเกจผูกไว้
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right tabular-nums">
                    <p className="text-sm font-semibold text-navy">
                      {formatTHB(monthly)}
                    </p>
                    <p className="text-[11px] text-ink-soft">เฉลี่ย/เดือน</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
