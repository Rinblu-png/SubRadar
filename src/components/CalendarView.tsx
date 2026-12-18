import { useMemo, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, CreditCard } from 'lucide-react';
import { CYCLE_SHORT_LABELS } from '../data/presets';
import { useSubscriptions } from '../context/SubscriptionContext';
import {
  formatTHB,
  formatThaiMonthYear,
  getMonthCalendarOccurrences,
  parseISODate,
} from '../utils/subscriptionMath';
import { AppMonogram, StatusPill } from './badges';

const WEEKDAYS = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];

export function CalendarView() {
  const {
    state: { subscriptions, todayIso },
    actions: { selectSubscription },
  } = useSubscriptions();

  const todayDate = useMemo(() => parseISODate(todayIso), [todayIso]);
  const [viewYear, setViewYear] = useState(() => todayDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(() => todayDate.getMonth());
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const occurrencesByDay = useMemo(
    () => getMonthCalendarOccurrences(subscriptions, viewYear, viewMonth),
    [subscriptions, viewYear, viewMonth]
  );

  const monthStats = useMemo(() => {
    let total = 0;
    let count = 0;
    for (const subs of occurrencesByDay.values()) {
      for (const sub of subs) {
        total += sub.price;
        count += 1;
      }
    }
    return { total, count };
  }, [occurrencesByDay]);

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: (number | null)[] = [];
    for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
    for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [viewYear, viewMonth]);

  const isCurrentMonth =
    viewYear === todayDate.getFullYear() && viewMonth === todayDate.getMonth();
  const todayDayNumber = todayDate.getDate();

  const goPrevMonth = () => {
    setSelectedDay(null);
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    setSelectedDay(null);
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    setViewYear(todayDate.getFullYear());
    setViewMonth(todayDate.getMonth());
    setSelectedDay(todayDate.getDate());
  };

  const panelItems = useMemo(() => {
    if (selectedDay !== null) {
      return (occurrencesByDay.get(selectedDay) ?? []).map((sub) => ({
        day: selectedDay,
        sub,
      }));
    }
    const all: { day: number; sub: (typeof subscriptions)[number] }[] = [];
    const sortedDays = Array.from(occurrencesByDay.keys()).toSorted(
      (a, b) => a - b
    );
    for (const day of sortedDays) {
      for (const sub of occurrencesByDay.get(day) ?? []) {
        all.push({ day, sub });
      }
    }
    return all;
  }, [selectedDay, occurrencesByDay]);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Calendar Grid */}
      <section
        aria-label="ปฏิทินวันตัดรอบรายเดือน"
        className="rounded-xl border border-sage bg-surface p-4 shadow-2xs sm:p-5 lg:col-span-8"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-navy">
              {formatThaiMonthYear(viewYear, viewMonth)}
            </h2>
            <p className="text-xs text-ink-muted tabular-nums">
              ตัดรอบทั้งหมด {monthStats.count} ครั้ง · ยอดรวม{' '}
              <span className="font-semibold text-navy">
                {formatTHB(monthStats.total)}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={goPrevMonth}
              aria-label="เดือนก่อนหน้า"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-sage-strong bg-surface text-navy transition-colors duration-150 hover:bg-surface-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goToday}
              className="rounded-lg border border-sage-strong bg-surface px-3 py-1.5 text-xs font-medium text-navy transition-colors duration-150 hover:bg-surface-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
            >
              เดือนนี้
            </button>
            <button
              type="button"
              onClick={goNextMonth}
              aria-label="เดือนถัดไป"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-sage-strong bg-surface text-navy transition-colors duration-150 hover:bg-surface-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-ink-soft">
          {WEEKDAYS.map((day) => (
            <div key={day} className="py-1.5">
              {day}
            </div>
          ))}
        </div>

        <div className="mt-1 grid grid-cols-7 gap-1.5">
          {calendarCells.map((day, idx) => {
            if (day === null) {
              return (
                <div
                  key={`empty-${idx}`}
                  className="min-h-[74px] rounded-lg bg-canvas/55 sm:min-h-[86px]"
                />
              );
            }

            const daySubs = occurrencesByDay.get(day) ?? [];
            const daySum = daySubs.reduce((acc, s) => acc + s.price, 0);
            const isToday = isCurrentMonth && day === todayDayNumber;
            const isSelected = selectedDay === day;
            const primaryColor = daySubs[0]?.brandColor;

            return (
              <button
                key={day}
                type="button"
                onClick={() =>
                  setSelectedDay((current) => (current === day ? null : day))
                }
                aria-label={`วันที่ ${day}${daySubs.length > 0 ? ` มี ${daySubs.length} รายการ รวม ${formatTHB(daySum)}` : ''}`}
                aria-pressed={isSelected}
                style={
                  daySubs.length > 0 && !isSelected
                    ? { borderColor: primaryColor }
                    : undefined
                }
                className={`flex min-h-[76px] flex-col justify-between rounded-lg p-1.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy sm:min-h-[90px] sm:p-2 ${
                  isSelected
                    ? 'border-2 border-navy bg-sage/55 ring-1 ring-navy/25'
                    : daySubs.length > 0
                      ? 'border-2 bg-surface hover:bg-surface-soft'
                      : 'border border-sage/60 bg-surface/70 hover:border-sage-strong'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium tabular-nums ${
                      isToday ? 'bg-navy text-canvas' : 'text-navy'
                    }`}
                  >
                    {day}
                  </span>
                  {daySum > 0 ? (
                    <span className="hidden text-[11px] font-semibold text-chestnut tabular-nums sm:inline">
                      {formatTHB(daySum)}
                    </span>
                  ) : null}
                </div>

                {daySubs.length > 0 ? (
                  <div className="mt-1 space-y-1">
                    {daySubs.slice(0, 2).map((sub) => (
                      <div
                        key={sub.id}
                        title={`${sub.name} (${formatTHB(sub.price)})`}
                        style={{ borderColor: sub.brandColor }}
                        className="rounded border bg-canvas/45 px-1.5 py-0.5 text-[10px] font-medium leading-tight text-navy sm:text-[11px]"
                      >
                        <span translate="no" className="block truncate">
                          {sub.name}
                        </span>
                      </div>
                    ))}
                    {daySubs.length > 2 ? (
                      <span className="block text-[10px] font-medium text-ink-soft tabular-nums">
                        +{daySubs.length - 2} รายการ
                      </span>
                    ) : null}
                  </div>
                ) : null}
              </button>
            );
          })}
        </div>
      </section>

      {/* Side Schedule Panel */}
      <aside
        aria-label="รายละเอียดวันตัดรอบ"
        className="rounded-xl border border-sage bg-surface p-4 shadow-2xs sm:p-5 lg:col-span-4"
      >
        <div className="flex items-center justify-between gap-2 border-b border-sage pb-3">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-chestnut" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-navy">
              {selectedDay !== null
                ? `รายการวันที่ ${selectedDay}`
                : 'รายการตัดรอบในเดือนนี้'}
            </h3>
          </div>
          {selectedDay !== null ? (
            <button
              type="button"
              onClick={() => setSelectedDay(null)}
              className="text-xs font-medium text-chestnut hover:text-chestnut-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
            >
              ดูทั้งเดือน
            </button>
          ) : null}
        </div>

        {panelItems.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm font-medium text-navy">
              ไม่มีรายการตัดรอบใน{selectedDay !== null ? 'วันนี้' : 'เดือนนี้'}
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              เลือกวันที่ที่มีกรอบสีบนปฏิทินเพื่อดูรายละเอียด
            </p>
          </div>
        ) : (
          <div className="mt-3 space-y-2">
            {panelItems.map(({ day, sub }) => (
              <button
                key={`${day}-${sub.id}`}
                type="button"
                onClick={() => selectSubscription(sub.id)}
                className="flex w-full items-center justify-between gap-3 rounded-lg border border-sage bg-canvas/45 p-3 text-left transition-colors duration-150 hover:border-sage-strong hover:bg-surface-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <AppMonogram
                    name={sub.name}
                    brandColor={sub.brandColor}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        translate="no"
                        className="truncate text-sm font-medium text-navy"
                      >
                        {sub.name}
                      </span>
                      <StatusPill status={sub.status} />
                    </div>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-muted tabular-nums">
                      <span>วันที่ {day}</span>
                      <span aria-hidden="true">·</span>
                      <CreditCard className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span className="truncate">{sub.paymentMethod}</span>
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right tabular-nums">
                  <p className="text-sm font-semibold text-navy">
                    {formatTHB(sub.price)}
                  </p>
                  <p className="text-[11px] text-ink-soft">
                    {CYCLE_SHORT_LABELS[sub.billingCycle]}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </aside>
    </div>
  );
}
