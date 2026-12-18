# SubRadar — Subscription & App Renewal Radar Design

**Date:** 2026-12-18
**Status:** Draft (Awaiting User Approval)

## 1. Intent & Why

People subscribe to many monthly and annual digital services (AI tools like ChatGPT Plus, Gemini AI Pro, Claude Pro; entertainment like YouTube Premium, Spotify Premium, Netflix; cloud and productivity like iCloud+, Canva Pro, Microsoft 365). Because billing dates are scattered across different cards, wallets, and app stores, users frequently forget upcoming renewals, get charged unexpectedly after free trials, forget to cancel unused plans, and lose track of total monthly/yearly spend.

**SubRadar** is an instant-use personal web app that centralizes all app subscriptions in one place, highlights upcoming billing dates by urgency color bands, visualizes monthly deduction dates on a calendar, summarizes spending by category and payment method, and provides an actionable pre-renewal checklist.

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **Zero-friction personal use:** Opens directly into a working dashboard with no login or setup wall.
- **Urgency-first radar:** Clearly surfaces overdue, critical (≤3 days), soon (≤7 days), upcoming (≤15 days), and prepare (≤30 days) renewals, with special emphasis on Free Trials and Cancel-Soon items.
- **Monthly billing calendar:** Lets the user see exact deduction dates for any month and total expected spend for that month.
- **Spend visibility:** Normalizes monthly/yearly spend and breaks it down by category and payment method (e.g., credit card vs. TrueMoney vs. Apple/Google Pay), plus highlights potential savings from Cancel-Soon plans.
- **Actionable renewal workflow:** Per-subscription checklist, one-click "Mark Paid / Roll to Next Cycle", status switching, `.ics` calendar export, and quick app presets when adding new subscriptions.
- **Realistic mock data + local persistence:** Seeded with realistic Thai-context subscriptions relative to today's date, persisted in `localStorage`, with a one-click reset to demo data.

### Non-Goals
- Backend server, database, or user authentication.
- Live bank/credit-card/App Store API integrations.
- Real server-side push, email, or LINE messaging delivery.

### Anti-Goals
- Requiring the user to enter data manually before seeing how the app works.
- Losing edits/checklist ticks on page refresh.
- Cluttered spreadsheet tables that hide which payment is about to hit next.

## 3. Technical Stack & Constraints (Builder Calls)

- **Framework:** Vite + React + TypeScript
- **Styling:** Tailwind CSS + `lucide-react` icons
- **Language & Currency:** Thai UI, THB (`฿`) currency formatting with `tabular-nums`
- **Persistence:** `localStorage` (`subradar_subscriptions_v1`), initialized from a dynamic mock dataset whose dates are offset from the user's current local date so urgency bands are always populated on first visit.
- **Visual Direction:** Clean, high-contrast personal-finance dashboard (crisp light neutral canvas, elevated white cards, semantic urgency color coding: rose/red for overdue & ≤3d, amber for ≤7d, orange for ≤15d, sky for ≤30d, slate/emerald for >30d, violet for Free Trial). Fully responsive for desktop and mobile.

## 4. Approaches Considered

1. **Approach 1: Single-Page Radar + Slide-over Drawer**
   - *Trade-off:* Fastest and simplest single-screen workflow, but lacks a monthly calendar view and dedicated spend breakdown.
2. **Approach 2: Multi-View Dashboard (Radar + Monthly Billing Calendar + Spend Insights) — Selected**
   - *Trade-off:* Slightly richer navigation (3 views via top tab bar), but gives full visibility into *when* money leaves each month and *where* the budget goes by category and payment method, while keeping the same fast Slide-over Detail Drawer across all views.

## 5. System Design

### 5.1 Data Model

```ts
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
  price: number; // THB
  billingCycle: BillingCycle;
  nextBillingDate: string; // ISO YYYY-MM-DD
  status: SubscriptionStatus;
  paymentMethod: string;
  autoRenew: boolean;
  manageUrl?: string;
  notes?: string;
  brandColor: string; // Hex color for app monogram badge
  checklist: ChecklistItem[];
}
```

### 5.2 Urgency & Calculation Rules

- **Calendar day delta:** `daysLeft = diffCalendarDays(nextBillingDate, localToday)`.
- **Urgency tiers** (for non-paused items):
  - `overdue`: `daysLeft < 0` (เลยกำหนด)
  - `critical`: `0 <= daysLeft <= 3` (ด่วนมาก ≤3 วัน)
  - `soon`: `4 <= daysLeft <= 7` (ด่วน ≤7 วัน)
  - `upcoming`: `8 <= daysLeft <= 15` (ใกล้ถึง ≤15 วัน)
  - `prepare`: `16 <= daysLeft <= 30` (เตรียมตัว ≤30 วัน)
  - `safe`: `daysLeft > 30` (ปกติ)
- **Spend normalization** (excludes `paused` items):
  - Monthly equivalent: `monthly -> price`, `yearly -> price / 12`, `weekly -> price * (52 / 12)`.
  - Yearly equivalent: `monthly -> price * 12`, `yearly -> price`, `weekly -> price * 52`.
- **Roll to Next Cycle ("จ่ายรอบนี้แล้ว"):**
  - Advances `nextBillingDate` by +7 days (`weekly`), +1 calendar month with end-of-month clamping (`monthly`), or +1 year with leap-day clamping (`yearly`).
  - Resets all checklist items' `done` to `false`.
  - If `status === 'trial'`, transitions `status` to `'active'`.

### 5.3 Views & Components

1. **Top Header & View Switcher**
   - App title (**SubRadar**), 3-tab navigation: **เรดาร์แจ้งเตือน**, **ปฏิทินวันตัดรอบ**, **สรุปค่าใช้จ่าย**.
   - Primary CTA button: **+ เพิ่มแพ็กเกจ** + secondary subtle button **รีเซ็ตข้อมูลตัวอย่าง**.

2. **View 1: เรดาร์แจ้งเตือน (Radar View)**
   - **KPI Summary Strip (4 cards):**
     - ยอดจ่ายเฉลี่ย/เดือน (THB)
     - ยอดรวมประมาณการ/ปี (THB)
     - กำลังจะตัดใน 7 วัน (จำนวนรายการ + ยอดรวม THB)
     - ต้องระวังเป็นพิเศษ (จำนวน Free Trial + เตรียมยกเลิก)
   - **Filter & Search Bar:**
     - Urgency filter chips (ทั้งหมด, ด่วน ≤7 วัน, ใกล้ถึง ≤15 วัน, เตรียมตัว ≤30 วัน, Free Trial, เตรียมยกเลิก, หยุดพัก)
     - Category dropdown + Search input + Sort selector (ใกล้ตัดรอบสุด / ราคาสูงสุด / ชื่อ A-Z)
   - **Subscription Radar List:**
     - Clean card layout with left urgency color bar, app monogram badge, name + provider, category & payment method pills, status badge, price/cycle, countdown badge, and checklist progress indicator (`2/4`).
     - Clicking any card opens the **Detail Drawer**.

3. **View 2: ปฏิทินวันตัดรอบ (Monthly Billing Calendar)**
   - Month navigation (`<` เดือนก่อนหน้า | เดือน/ปี พ.ศ. | เดือนถัดไป `>` + ปุ่ม "เดือนนี้") and total expected spend for the viewed month.
   - 7-column calendar grid (อา–ส) projecting active/trial/cancel_soon subscriptions onto their billing dates in the selected month.
   - Each date cell displays color-coded app dots/pills and daily total if non-zero.
   - Side/bottom detail panel showing all subscriptions scheduled on the selected date (or all items for the month if no date is clicked), clickable to open the **Detail Drawer**.

4. **View 3: สรุปค่าใช้จ่าย (Spend & Insights View)**
   - **Category Breakdown:** Visual horizontal progress bars by category (AI Tools, บันเทิง/สตรีมมิ่ง, คลาวด์, ทำงาน/ดีไซน์, อื่นๆ) showing monthly cost, percentage share, and item count.
   - **Payment Method Breakdown:** Monthly total grouped by payment channel (e.g., บัตรเครดิต, TrueMoney Wallet, Apple Pay, Google Play) so the user knows how much balance to keep ready in each channel.
   - **Potential Savings Card:** Lists items marked `cancel_soon` with total THB/month and THB/year saved if cancelled before renewal.

5. **Slide-over Detail Drawer**
   - Displays full details, urgency banner, billing cycle, payment method, auto-renew indicator, manage/cancel URL link, and notes.
   - **Interactive Pre-Renewal Checklist:** Toggle checkboxes, add a custom checklist step, or remove a step.
   - **Quick Actions:**
     - **จ่ายรอบนี้แล้ว (เลื่อนรอบถัดไป)**
     - **เปลี่ยนสถานะ** (ใช้งานอยู่ / ทดลองใช้ฟรี / เตรียมยกเลิก / หยุดพัก)
     - **ดาวน์โหลดลงปฏิทิน (.ics)**
     - **แก้ไข** / **ลบรายการ**

6. **Add / Edit Subscription Modal**
   - **Popular App Presets** (one-click fill): ChatGPT Plus, Gemini AI Pro, Claude Pro, YouTube Premium, Spotify Premium, Netflix Standard, iCloud+ 200GB, Canva Pro, Microsoft 365, Adobe Creative Cloud.
   - Form fields: Name, Provider, Category, Price (THB), Billing Cycle, Next Billing Date, Status, Payment Method, Auto-Renew toggle, Manage URL, Notes, and editable Checklist items.

### 5.4 Initial Mock Dataset (10 Realistic Subscriptions)

Generated dynamically relative to today's date (`+offsetDays`):
1. **Claude Pro** (AI, Free Trial, ฿700/เดือน, `+2 วัน`) — Urgent trial alert!
2. **ChatGPT Plus** (AI, Active, ฿700/เดือน, `+3 วัน`) — Critical ≤3d
3. **YouTube Premium** (Entertainment, Active, ฿179/เดือน, `+6 วัน`) — Soon ≤7d
4. **Netflix Standard** (Entertainment, Cancel Soon, ฿349/เดือน, `+9 วัน`) — Cancel-soon ≤15d
5. **Spotify Premium** (Entertainment, Active, ฿139/เดือน, `+14 วัน`) — Upcoming ≤15d
6. **iCloud+ 200GB** (Cloud, Active, ฿99/เดือน, `+21 วัน`) — Prepare ≤30d
7. **Canva Pro** (Productivity, Active, ฿229/เดือน, `+26 วัน`) — Prepare ≤30d
8. **Gemini AI Pro** (AI, Active, ฿750/เดือน, `+38 วัน`) — Safe >30d
9. **Microsoft 365 Personal** (Productivity, Active, ฿2,099/ปี, `+68 วัน`) — Yearly safe
10. **Adobe Creative Cloud** (Productivity, Paused, ฿1,800/เดือน, `+15 วัน`) — Paused example

## 6. Verification Plan

- Unit tests (Vitest) for pure domain logic: date delta calculation, urgency tier classification, monthly/yearly spend normalization, cycle rollover (including end-of-month clamping), calendar month projection, and `.ics` file generation.
- Production build verification (`npm run build`) and visual/interactive check in the browser.
