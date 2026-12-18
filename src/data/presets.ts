import type {
  AppPreset,
  BillingCycle,
  SubscriptionCategory,
  SubscriptionStatus,
} from '../types/subscription';

export const CATEGORY_META: Record<
  SubscriptionCategory,
  { label: string; color: string; bgClass: string; textClass: string }
> = {
  ai: {
    label: 'AI & ผู้ช่วยอัจฉริยะ',
    color: '#6366f1',
    bgClass: 'bg-indigo-50',
    textClass: 'text-indigo-700',
  },
  entertainment: {
    label: 'บันเทิง & สตรีมมิ่ง',
    color: '#e11d48',
    bgClass: 'bg-rose-50',
    textClass: 'text-rose-700',
  },
  cloud: {
    label: 'คลาวด์ & พื้นที่เก็บข้อมูล',
    color: '#0284c7',
    bgClass: 'bg-sky-50',
    textClass: 'text-sky-700',
  },
  productivity: {
    label: 'ทำงาน & ออกแบบ',
    color: '#0d9488',
    bgClass: 'bg-teal-50',
    textClass: 'text-teal-700',
  },
  other: {
    label: 'อื่นๆ',
    color: '#64748b',
    bgClass: 'bg-slate-100',
    textClass: 'text-slate-700',
  },
};

export const CYCLE_LABELS: Record<BillingCycle, string> = {
  weekly: 'รายสัปดาห์',
  monthly: 'รายเดือน',
  yearly: 'รายปี',
};

export const CYCLE_SHORT_LABELS: Record<BillingCycle, string> = {
  weekly: '/สัปดาห์',
  monthly: '/เดือน',
  yearly: '/ปี',
};

export const STATUS_LABELS: Record<SubscriptionStatus, string> = {
  active: 'ใช้งานอยู่',
  trial: 'ทดลองใช้ฟรี',
  cancel_soon: 'เตรียมยกเลิก',
  paused: 'หยุดพัก',
};

export const PAYMENT_METHOD_SUGGESTIONS = [
  'บัตรเครดิต KBank ••4821',
  'บัตรเครดิต SCB ••9014',
  'TrueMoney Wallet',
  'Apple Pay / App Store',
  'Google Play Billing',
  'บัตรเดบิต YouTrip',
];

export const APP_PRESETS: AppPreset[] = [
  {
    id: 'chatgpt-plus',
    name: 'ChatGPT Plus',
    provider: 'OpenAI',
    category: 'ai',
    price: 700,
    billingCycle: 'monthly',
    brandColor: '#10a37f',
    manageUrl: 'https://chatgpt.com/#settings/Subscription',
    defaultChecklist: [
      'เช็กว่าเดือนนี้ใช้งานคุ้มค่ากับค่าบริการไหม',
      'ตรวจสอบวงเงินบัตรที่ผูกไว้ก่อนวันตัดรอบ',
      'เทียบแพ็กเกจกับ AI ตัวอื่นที่สมัครซ้ำซ้อนอยู่',
    ],
  },
  {
    id: 'gemini-ai-pro',
    name: 'Google AI Pro',
    provider: 'Google One',
    category: 'ai',
    price: 750,
    billingCycle: 'monthly',
    brandColor: '#2563eb',
    manageUrl: 'https://one.google.com/settings',
    defaultChecklist: [
      'เช็กพื้นที่ Google Drive 2TB ที่แถมมาว่าใช้ไปเท่าไร',
      'ตรวจสอบช่องทางชำระเงินใน Google Play',
      'พิจารณาว่าจะต่ออายุหรือสลับไปแผนอื่น',
    ],
  },
  {
    id: 'claude-pro',
    name: 'Claude Pro',
    provider: 'Anthropic',
    category: 'ai',
    price: 700,
    billingCycle: 'monthly',
    brandColor: '#d97757',
    manageUrl: 'https://claude.ai/settings/billing',
    defaultChecklist: [
      'ตรวจสอบวันสิ้นสุดรอบก่อนระบบตัดเงินอัตโนมัติ',
      'Export แชทหรือโปรเจกต์สำคัญเก็บไว้ถ้าจะยกเลิก',
      'เช็กยอดเงินในบัตร/วอลเล็ตให้พร้อม',
    ],
  },
  {
    id: 'youtube-premium',
    name: 'YouTube Premium',
    provider: 'Google',
    category: 'entertainment',
    price: 179,
    billingCycle: 'monthly',
    brandColor: '#dc2626',
    manageUrl: 'https://www.youtube.com/paid_memberships',
    defaultChecklist: [
      'เช็กว่าดู YouTube / ฟัง YouTube Music บ่อยแค่ไหน',
      'ตรวจสอบว่าสมัครผ่านเว็บตรง (ถูกกว่าผ่าน App Store)',
      'เตรียมยอดเงินในช่องทางชำระเงินให้เพียงพอ',
    ],
  },
  {
    id: 'spotify-premium',
    name: 'Spotify Premium',
    provider: 'Spotify',
    category: 'entertainment',
    price: 139,
    billingCycle: 'monthly',
    brandColor: '#16a34a',
    manageUrl: 'https://www.spotify.com/th-th/account/overview/',
    defaultChecklist: [
      'เช็กสิทธิ์แพ็กเกจ Duo หรือ Family ถ้าหารกับเพื่อนได้',
      'ตรวจสอบยอดเงินใน TrueMoney / บัตรที่ผูกไว้',
    ],
  },
  {
    id: 'netflix-standard',
    name: 'Netflix Standard',
    provider: 'Netflix',
    category: 'entertainment',
    price: 349,
    billingCycle: 'monthly',
    brandColor: '#b91c1c',
    manageUrl: 'https://www.netflix.com/youraccount',
    defaultChecklist: [
      'เช็กว่าเดือนนี้มีซีรีส์หรือหนังที่กำลังดูค้างอยู่ไหม',
      'ถ้าไม่ได้ดูเกิน 2 สัปดาห์ ให้กดยกเลิกก่อนตัดรอบ',
      'เช็กความละเอียดแพ็กเกจว่าลดระดับลงได้หรือไม่',
    ],
  },
  {
    id: 'icloud-200',
    name: 'iCloud+ 200GB',
    provider: 'Apple',
    category: 'cloud',
    price: 99,
    billingCycle: 'monthly',
    brandColor: '#0284c7',
    manageUrl: 'https://www.icloud.com/storage/',
    defaultChecklist: [
      'เช็กพื้นที่สำรองรูปภาพและไฟล์บน iCloud',
      'เติมเงินเข้าช่องทาง Apple Pay / TrueMoney ให้พอ',
    ],
  },
  {
    id: 'canva-pro',
    name: 'Canva Pro',
    provider: 'Canva',
    category: 'productivity',
    price: 229,
    billingCycle: 'monthly',
    brandColor: '#7c3aed',
    manageUrl: 'https://www.canva.com/settings/billing-and-teams',
    defaultChecklist: [
      'ดาวน์โหลดไฟล์งานออกแบบที่ใช้ Asset Pro เก็บไว้ก่อน',
      'เช็กว่าเดือนหน้ามีงานออกแบบที่ต้องใช้ Pro ไหม',
    ],
  },
  {
    id: 'microsoft-365',
    name: 'Microsoft 365 Personal',
    provider: 'Microsoft',
    category: 'productivity',
    price: 2099,
    billingCycle: 'yearly',
    brandColor: '#ea580c',
    manageUrl: 'https://account.microsoft.com/services',
    defaultChecklist: [
      'เช็กโปรโมชันโค้ดรายปีตามร้านค้าออนไลน์ (มักถูกกว่าตัดบัตรตรง)',
      'ปิด Auto-renew ถ้าจะเติมด้วยคีย์โปรโมชันแทน',
      'สำรองไฟล์สำคัญบน OneDrive 1TB',
    ],
  },
  {
    id: 'adobe-cc',
    name: 'Adobe Creative Cloud',
    provider: 'Adobe',
    category: 'productivity',
    price: 1800,
    billingCycle: 'monthly',
    brandColor: '#e11d48',
    manageUrl: 'https://account.adobe.com/plans',
    defaultChecklist: [
      'ตรวจสอบเงื่อนไขค่าธรรมเนียมยกเลิกสัญญารายปี',
      'เช็กว่าใช้โปรแกรมครบตามแพ็กเกจหรือเปลี่ยนเป็นแผนเดี่ยวได้',
    ],
  },
];
