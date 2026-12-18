import { useEffect, useState, type FormEvent } from 'react';
import {
  CalendarPlus,
  Check,
  ExternalLink,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { CYCLE_LABELS, STATUS_LABELS } from '../data/presets';
import { useSubscriptions } from '../context/SubscriptionContext';
import type { Subscription, SubscriptionStatus } from '../types/subscription';
import {
  diffCalendarDays,
  formatTHB,
  formatThaiDate,
  generateIcsContent,
  getUrgencyTier,
} from '../utils/subscriptionMath';
import { AppMonogram, UrgencyBadge } from './badges';

const STATUS_OPTIONS: SubscriptionStatus[] = [
  'active',
  'trial',
  'cancel_soon',
  'paused',
];

export function SubscriptionDrawer({
  onEdit,
}: {
  onEdit: (sub: Subscription) => void;
}) {
  const {
    state: { todayIso },
    meta: { selectedSubscription: sub },
    actions: {
      selectSubscription,
      updateStatus,
      toggleChecklistItem,
      addChecklistItem,
      removeChecklistItem,
      markPaidAndRoll,
      deleteSubscription,
      showToast,
    },
  } = useSubscriptions();

  const [newChecklistLabel, setNewChecklistLabel] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setConfirmDelete(false);
    setNewChecklistLabel('');
  }, [sub?.id]);

  useEffect(() => {
    if (!sub) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        selectSubscription(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sub, selectSubscription]);

  if (!sub) return null;

  const daysLeft = diffCalendarDays(sub.nextBillingDate, todayIso);
  const tier = getUrgencyTier(sub, todayIso);
  const completedCount = sub.checklist.filter((item) => item.done).length;

  const handleAddChecklist = (e: FormEvent) => {
    e.preventDefault();
    if (!newChecklistLabel.trim()) return;
    addChecklistItem(sub.id, newChecklistLabel);
    setNewChecklistLabel('');
  };

  const handleExportIcs = () => {
    const ics = generateIcsContent(sub);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${sub.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-renewal.ics`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(`ดาวน์โหลดไฟล์ปฏิทินสำหรับ ${sub.name} แล้ว`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
    >
      <div
        className="fixed inset-0 bg-navy/35 backdrop-blur-[1px] transition-opacity duration-150"
        onClick={() => selectSubscription(null)}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-surface shadow-2xl overscroll-contain">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-sage px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <AppMonogram name={sub.name} brandColor={sub.brandColor} />
            <div className="min-w-0">
              <h2
                id="drawer-title"
                translate="no"
                className="truncate text-base font-semibold text-navy"
              >
                {sub.name}
              </h2>
              <p className="truncate text-xs text-ink-muted">
                {CYCLE_LABELS[sub.billingCycle]} · {sub.paymentMethod}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => selectSubscription(null)}
            aria-label="ปิดแผงรายละเอียด"
            className="rounded-lg p-1.5 text-ink-soft transition-colors duration-150 hover:bg-surface-soft hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 overscroll-contain">
          {/* Price + Next Date */}
          <div className="flex items-center justify-between rounded-xl border border-sage bg-canvas/70 p-4">
            <div className="tabular-nums">
              <p className="text-2xl font-semibold text-navy">
                {formatTHB(sub.price)}
              </p>
              <p className="mt-0.5 text-xs text-ink-muted">
                ตัดรอบ {formatThaiDate(sub.nextBillingDate)}
              </p>
            </div>
            <UrgencyBadge tier={tier} daysLeft={daysLeft} />
          </div>

          {/* Primary Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => markPaidAndRoll(sub.id)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-navy px-3.5 py-2.5 text-sm font-medium text-canvas transition-colors duration-150 hover:bg-navy-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              จ่ายรอบนี้แล้ว
            </button>

            <button
              type="button"
              onClick={handleExportIcs}
              aria-label="ดาวน์โหลดลงปฏิทิน (.ics)"
              title="ดาวน์โหลดลงปฏิทิน (.ics)"
              className="inline-flex items-center gap-1.5 rounded-lg border border-sage-strong bg-surface px-3 py-2.5 text-sm font-medium text-navy transition-colors duration-150 hover:bg-surface-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
            >
              <CalendarPlus className="h-4 w-4" aria-hidden="true" />
              ปฏิทิน
            </button>
          </div>

          {/* Compact Status Select */}
          <div className="flex items-center justify-between gap-3 rounded-lg border border-sage bg-canvas/35 px-3.5 py-2.5">
            <label
              htmlFor="drawer-status"
              className="text-sm font-medium text-navy"
            >
              สถานะ
            </label>
            <select
              id="drawer-status"
              name="status"
              value={sub.status}
              onChange={(e) =>
                updateStatus(sub.id, e.target.value as SubscriptionStatus)
              }
              className="rounded-md border border-sage-strong bg-surface px-2.5 py-1 text-sm font-medium text-navy focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/15"
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </div>

          {/* Checklist */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-navy">
                Checklist ก่อนตัดรอบ
              </h3>
              <span className="text-xs text-ink-soft tabular-nums">
                {completedCount}/{sub.checklist.length}
              </span>
            </div>

            <div className="space-y-1.5">
              {sub.checklist.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-2 rounded-lg border border-sage bg-surface px-3 py-2"
                >
                  <label className="flex flex-1 cursor-pointer items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={item.done}
                      onChange={() => toggleChecklistItem(sub.id, item.id)}
                      className="sr-only peer"
                    />
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-navy ${
                        item.done
                          ? 'border-chestnut bg-chestnut text-surface'
                          : 'border-sage-strong bg-canvas/50'
                      }`}
                    >
                      {item.done ? <Check className="h-3 w-3" /> : null}
                    </span>
                    <span
                      className={`text-sm leading-snug ${
                        item.done
                          ? 'text-ink-soft/70 line-through'
                          : 'text-navy'
                      }`}
                    >
                      {item.label}
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => removeChecklistItem(sub.id, item.id)}
                    aria-label={`ลบ ${item.label}`}
                    className="rounded p-1 text-ink-soft transition-colors duration-150 hover:text-[#8F2420] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddChecklist} className="mt-2 flex gap-2">
              <label htmlFor="new-checklist-item" className="sr-only">
                เพิ่มรายการตรวจสอบใหม่
              </label>
              <input
                id="new-checklist-item"
                name="checklistItem"
                type="text"
                autoComplete="off"
                value={newChecklistLabel}
                onChange={(e) => setNewChecklistLabel(e.target.value)}
                placeholder="เพิ่มรายการที่ต้องเช็ก…"
                className="flex-1 rounded-lg border border-sage-strong bg-canvas/40 px-3 py-1.5 text-sm text-navy placeholder:text-ink-soft/75 focus:border-navy focus:bg-surface focus:outline-none focus:ring-2 focus:ring-navy/15"
              />
              <button
                type="submit"
                aria-label="เพิ่ม Checklist"
                className="inline-flex items-center justify-center rounded-lg border border-sage-strong bg-surface px-2.5 py-1.5 text-navy transition-colors duration-150 hover:bg-surface-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </div>

          {/* Optional Notes & Manage URL */}
          {sub.notes || sub.manageUrl ? (
            <div className="space-y-2.5 border-t border-sage pt-4 text-sm">
              {sub.notes ? <p className="text-ink-muted">{sub.notes}</p> : null}
              {sub.manageUrl ? (
                <a
                  href={sub.manageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-chestnut hover:text-chestnut-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                >
                  เปิดหน้าจัดการ / ยกเลิกแพ็กเกจ
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-sage bg-canvas/55 px-5 py-3">
          <button
            type="button"
            onClick={() => onEdit(sub)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sage-strong bg-surface px-3 py-1.5 text-sm font-medium text-navy transition-colors duration-150 hover:bg-surface-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            แก้ไข
          </button>

          {confirmDelete ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => deleteSubscription(sub.id)}
                className="rounded-lg bg-[#8F2420] px-3 py-1.5 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#751D1A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F2420]"
              >
                ยืนยันลบ
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:bg-sage/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
              >
                ยกเลิก
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-[#8F2420] transition-colors duration-150 hover:bg-[#FBE7E2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F2420]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              ลบ
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
