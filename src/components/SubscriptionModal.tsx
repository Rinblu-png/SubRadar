import { useEffect, useState, type FormEvent } from 'react';
import { ChevronDown, X } from 'lucide-react';
import {
  APP_PRESETS,
  CATEGORY_META,
  CYCLE_LABELS,
  PAYMENT_METHOD_SUGGESTIONS,
  STATUS_LABELS,
} from '../data/presets';
import type {
  AppPreset,
  BillingCycle,
  Subscription,
  SubscriptionCategory,
  SubscriptionStatus,
} from '../types/subscription';
import { addDays, toLocalISODate } from '../utils/subscriptionMath';

interface SubscriptionModalProps {
  isOpen: boolean;
  editingSubscription: Subscription | null;
  onClose: () => void;
  onSave: (data: Omit<Subscription, 'id'>, editingId?: string) => void;
}

const TOP_PRESETS = APP_PRESETS.slice(0, 6);

export function SubscriptionModal({
  isOpen,
  editingSubscription,
  onClose,
  onSave,
}: SubscriptionModalProps) {
  const [name, setName] = useState('');
  const [provider, setProvider] = useState('');
  const [category, setCategory] = useState<SubscriptionCategory>('ai');
  const [price, setPrice] = useState('199');
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [nextBillingDate, setNextBillingDate] = useState(() =>
    addDays(toLocalISODate(), 14)
  );
  const [status, setStatus] = useState<SubscriptionStatus>('active');
  const [paymentMethod, setPaymentMethod] = useState(
    PAYMENT_METHOD_SUGGESTIONS[0]
  );
  const [autoRenew, setAutoRenew] = useState(true);
  const [manageUrl, setManageUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [brandColor, setBrandColor] = useState('#0A2947');
  const [checklistText, setChecklistText] = useState(
    'เช็กว่าเดือนนี้ได้ใช้งานคุ้มค่าไหม\nตรวจสอบยอดเงินในบัตร/วอลเล็ตก่อนวันตัดรอบ'
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage(null);
    if (editingSubscription) {
      setName(editingSubscription.name);
      setProvider(editingSubscription.provider);
      setCategory(editingSubscription.category);
      setPrice(String(editingSubscription.price));
      setBillingCycle(editingSubscription.billingCycle);
      setNextBillingDate(editingSubscription.nextBillingDate);
      setStatus(editingSubscription.status);
      setPaymentMethod(editingSubscription.paymentMethod);
      setAutoRenew(editingSubscription.autoRenew);
      setManageUrl(editingSubscription.manageUrl ?? '');
      setNotes(editingSubscription.notes ?? '');
      setBrandColor(editingSubscription.brandColor);
      setChecklistText(
        editingSubscription.checklist.map((c) => c.label).join('\n')
      );
    } else {
      setName('');
      setProvider('');
      setCategory('ai');
      setPrice('199');
      setBillingCycle('monthly');
      setNextBillingDate(addDays(toLocalISODate(), 14));
      setStatus('active');
      setPaymentMethod(PAYMENT_METHOD_SUGGESTIONS[0]);
      setAutoRenew(true);
      setManageUrl('');
      setNotes('');
      setBrandColor('#0A2947');
      setChecklistText(
        'เช็กว่าเดือนนี้ได้ใช้งานคุ้มค่าไหม\nตรวจสอบยอดเงินในบัตร/วอลเล็ตก่อนวันตัดรอบ'
      );
    }
  }, [isOpen, editingSubscription]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const applyPreset = (preset: AppPreset) => {
    setName(preset.name);
    setProvider(preset.provider);
    setCategory(preset.category);
    setPrice(String(preset.price));
    setBillingCycle(preset.billingCycle);
    setBrandColor(preset.brandColor);
    setManageUrl(preset.manageUrl);
    setChecklistText(preset.defaultChecklist.join('\n'));
    setErrorMessage(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(price);
    if (!name.trim()) {
      setErrorMessage('กรุณากรอกชื่อแอปหรือแพ็กเกจ');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      setErrorMessage('กรุณากรอกราคาเป็นตัวเลขตั้งแต่ 0 ขึ้นไป');
      return;
    }
    if (!nextBillingDate) {
      setErrorMessage('กรุณาเลือกวันตัดรอบถัดไป');
      return;
    }

    const lines = checklistText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const existingMap = new Map(
      editingSubscription?.checklist.map((c) => [c.label, c]) ?? []
    );

    const checklist = lines.map((label, idx) => {
      const prev = existingMap.get(label);
      return prev
        ? prev
        : { id: `chk-${Date.now()}-${idx}`, label, done: false };
    });

    onSave(
      {
        name: name.trim(),
        provider: provider.trim() || name.trim(),
        category,
        price: numericPrice,
        billingCycle,
        nextBillingDate,
        status,
        paymentMethod: paymentMethod.trim() || 'ไม่ระบุช่องทาง',
        autoRenew,
        manageUrl: manageUrl.trim() || undefined,
        notes: notes.trim() || undefined,
        brandColor,
        checklist,
      },
      editingSubscription?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="fixed inset-0 bg-navy/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-sage bg-surface shadow-2xl overscroll-contain">
        <div className="flex items-center justify-between border-b border-sage px-5 py-3.5">
          <h2 id="modal-title" className="text-base font-semibold text-navy">
            {editingSubscription ? 'แก้ไขแพ็กเกจ' : 'เพิ่มแพ็กเกจใหม่'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="rounded-lg p-1.5 text-ink-soft transition-colors duration-150 hover:bg-surface-soft hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 space-y-4 overflow-y-auto px-5 py-4 overscroll-contain"
        >
          {!editingSubscription ? (
            <div>
              <p className="mb-1.5 text-xs font-medium text-ink-soft">
                เลือกด่วนจากแอปยอดนิยม
              </p>
              <div className="flex flex-wrap gap-1.5">
                {TOP_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-sage-strong bg-canvas/70 px-2.5 py-1 text-xs font-medium text-navy transition-colors duration-150 hover:border-chestnut hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: preset.brandColor }}
                    />
                    <span translate="no">{preset.name}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {errorMessage ? (
            <div
              role="alert"
              className="rounded-lg border border-[#DFADA4] bg-[#FBE7E2] px-3 py-2 text-xs font-medium text-[#8F2420]"
            >
              {errorMessage}
            </div>
          ) : null}

          <div>
            <label
              htmlFor="sub-name"
              className="mb-1 block text-xs font-medium text-navy"
            >
              ชื่อแอป / แพ็กเกจ *
            </label>
            <input
              id="sub-name"
              name="name"
              type="text"
              required
              autoComplete="off"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="เช่น ChatGPT Plus, YouTube Premium…"
              className="w-full rounded-lg border border-sage-strong bg-white/80 px-3 py-2 text-sm text-navy focus:border-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy/15"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="sub-price"
                className="mb-1 block text-xs font-medium text-navy"
              >
                ราคา (บาท) *
              </label>
              <input
                id="sub-price"
                name="price"
                type="number"
                inputMode="decimal"
                min="0"
                step="1"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-lg border border-sage-strong bg-white/80 px-3 py-2 text-sm text-navy tabular-nums focus:border-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy/15"
              />
            </div>

            <div>
              <label
                htmlFor="sub-cycle"
                className="mb-1 block text-xs font-medium text-navy"
              >
                รอบตัดเงิน
              </label>
              <select
                id="sub-cycle"
                name="billingCycle"
                value={billingCycle}
                onChange={(e) => setBillingCycle(e.target.value as BillingCycle)}
                className="w-full rounded-lg border border-sage-strong bg-white/80 px-3 py-2 text-sm text-navy focus:border-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy/15"
              >
                {(Object.keys(CYCLE_LABELS) as BillingCycle[]).map((key) => (
                  <option key={key} value={key}>
                    {CYCLE_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="sub-date"
                className="mb-1 block text-xs font-medium text-navy"
              >
                วันตัดรอบถัดไป *
              </label>
              <input
                id="sub-date"
                name="nextBillingDate"
                type="date"
                required
                value={nextBillingDate}
                onChange={(e) => setNextBillingDate(e.target.value)}
                className="w-full rounded-lg border border-sage-strong bg-white/80 px-3 py-2 text-sm text-navy tabular-nums focus:border-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy/15"
              />
            </div>

            <div>
              <label
                htmlFor="sub-status"
                className="mb-1 block text-xs font-medium text-navy"
              >
                สถานะ
              </label>
              <select
                id="sub-status"
                name="status"
                value={status}
                onChange={(e) => setStatus(e.target.value as SubscriptionStatus)}
                className="w-full rounded-lg border border-sage-strong bg-white/80 px-3 py-2 text-sm text-navy focus:border-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy/15"
              >
                {(Object.keys(STATUS_LABELS) as SubscriptionStatus[]).map(
                  (key) => (
                    <option key={key} value={key}>
                      {STATUS_LABELS[key]}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="sub-category"
                className="mb-1 block text-xs font-medium text-navy"
              >
                หมวดหมู่
              </label>
              <select
                id="sub-category"
                name="category"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as SubscriptionCategory)
                }
                className="w-full rounded-lg border border-sage-strong bg-white/80 px-3 py-2 text-sm text-navy focus:border-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy/15"
              >
                {(Object.keys(CATEGORY_META) as SubscriptionCategory[]).map(
                  (key) => (
                    <option key={key} value={key}>
                      {CATEGORY_META[key].label}
                    </option>
                  )
                )}
              </select>
            </div>

            <div>
              <label
                htmlFor="sub-payment"
                className="mb-1 block text-xs font-medium text-navy"
              >
                ช่องทางตัดเงิน
              </label>
              <input
                id="sub-payment"
                name="paymentMethod"
                type="text"
                list="payment-method-list"
                autoComplete="off"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                placeholder="เช่น TrueMoney Wallet…"
                className="w-full rounded-lg border border-sage-strong bg-white/80 px-3 py-2 text-sm text-navy focus:border-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy/15"
              />
              <datalist id="payment-method-list">
                {PAYMENT_METHOD_SUGGESTIONS.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </div>
          </div>

          {/* Progressive disclosure for optional details */}
          <details className="group rounded-xl border border-sage bg-canvas/45">
            <summary className="flex cursor-pointer list-none items-center justify-between px-3.5 py-2.5 text-xs font-medium text-ink-muted hover:text-navy">
              <span>รายละเอียดเพิ่มเติม (Checklist, ลิงก์จัดการ, บันทึก)</span>
              <ChevronDown
                className="h-4 w-4 text-ink-soft transition-transform duration-150 group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>

            <div className="space-y-3 border-t border-sage p-3.5">
              <div>
                <label
                  htmlFor="sub-checklist"
                  className="mb-1 block text-xs font-medium text-navy"
                >
                  Checklist ก่อนตัดรอบ (บรรทัดละ 1 ข้อ)
                </label>
                <textarea
                  id="sub-checklist"
                  name="checklist"
                  rows={3}
                  value={checklistText}
                  onChange={(e) => setChecklistText(e.target.value)}
                  className="w-full rounded-lg border border-sage-strong bg-white/85 px-3 py-2 text-sm text-navy focus:border-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy/15"
                />
              </div>

              <div>
                <label
                  htmlFor="sub-url"
                  className="mb-1 block text-xs font-medium text-navy"
                >
                  ลิงก์หน้าจัดการ / ยกเลิกแพ็กเกจ
                </label>
                <input
                  id="sub-url"
                  name="manageUrl"
                  type="url"
                  spellCheck={false}
                  value={manageUrl}
                  onChange={(e) => setManageUrl(e.target.value)}
                  placeholder="https://…"
                  className="w-full rounded-lg border border-sage-strong bg-white/85 px-3 py-2 text-sm text-navy focus:border-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy/15"
                />
              </div>

              <div>
                <label
                  htmlFor="sub-notes"
                  className="mb-1 block text-xs font-medium text-navy"
                >
                  บันทึกเพิ่มเติม
                </label>
                <input
                  id="sub-notes"
                  name="notes"
                  type="text"
                  autoComplete="off"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="เช่น แชร์กับเพื่อน หรือใช้เฉพาะช่วงโปรเจกต์…"
                  className="w-full rounded-lg border border-sage-strong bg-white/85 px-3 py-2 text-sm text-navy focus:border-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy/15"
                />
              </div>
            </div>
          </details>

          <div className="flex items-center justify-end gap-2 border-t border-sage pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-sage-strong bg-surface px-4 py-2 text-sm font-medium text-navy transition-colors duration-150 hover:bg-surface-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="rounded-lg bg-navy px-4 py-2 text-sm font-medium text-canvas transition-colors duration-150 hover:bg-navy-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              {editingSubscription ? 'บันทึก' : 'เพิ่มแพ็กเกจ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
