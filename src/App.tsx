import { useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw, X } from 'lucide-react';
import { CalendarView } from './components/CalendarView';
import { Header } from './components/Header';
import { InsightsView } from './components/InsightsView';
import { RadarView } from './components/RadarView';
import { SubscriptionDrawer } from './components/SubscriptionDrawer';
import { SubscriptionModal } from './components/SubscriptionModal';
import {
  SubscriptionProvider,
  useSubscriptions,
} from './context/SubscriptionContext';
import type { AppView, Subscription } from './types/subscription';

function getInitialViewFromUrl(): AppView {
  try {
    const param = new URLSearchParams(window.location.search).get('view');
    if (param === 'radar' || param === 'calendar' || param === 'insights') {
      return param;
    }
  } catch {
    // Ignore URL errors
  }
  return 'radar';
}

function SubRadarShell() {
  const {
    state: { toastMessage },
    actions: { addSubscription, updateSubscription, resetToDemoData, dismissToast },
  } = useSubscriptions();

  const [activeView, setActiveView] = useState<AppView>(() =>
    getInitialViewFromUrl()
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSub, setEditingSub] = useState<Subscription | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('view', activeView);
    window.history.replaceState({}, '', url.toString());
  }, [activeView]);

  const handleOpenAdd = () => {
    setEditingSub(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (sub: Subscription) => {
    setEditingSub(sub);
    setModalOpen(true);
  };

  const handleSave = (data: Omit<Subscription, 'id'>, editingId?: string) => {
    if (editingId) {
      updateSubscription({ ...data, id: editingId });
    } else {
      addSubscription(data);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-navy">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-navy focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-canvas"
      >
        ข้ามไปยังเนื้อหาหลัก
      </a>

      <Header
        activeView={activeView}
        onChangeView={setActiveView}
        onOpenAddModal={handleOpenAdd}
      />

      <main
        id="main-content"
        className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6"
      >
        {activeView === 'radar' ? (
          <RadarView onOpenAddModal={handleOpenAdd} />
        ) : activeView === 'calendar' ? (
          <CalendarView />
        ) : (
          <InsightsView />
        )}
      </main>

      <footer className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5 text-xs text-ink-soft sm:px-6">
        <span>บันทึกข้อมูลอัตโนมัติบนเครื่องนี้</span>
        {confirmReset ? (
          <span className="flex items-center gap-2">
            <span className="font-medium text-chestnut-hover">
              รีเซ็ตกลับเป็นข้อมูลตัวอย่าง?
            </span>
            <button
              type="button"
              onClick={() => {
                resetToDemoData();
                setConfirmReset(false);
              }}
              className="rounded bg-chestnut px-2 py-0.5 font-medium text-surface hover:bg-chestnut-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chestnut"
            >
              ยืนยัน
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="text-ink-muted hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
            >
              ยกเลิก
            </button>
          </span>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1 text-ink-soft transition-colors duration-150 hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            รีเซ็ตข้อมูลตัวอย่าง
          </button>
        )}
      </footer>

      <SubscriptionDrawer onEdit={handleOpenEdit} />

      <SubscriptionModal
        isOpen={modalOpen}
        editingSubscription={editingSub}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      />

      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2"
      >
        {toastMessage ? (
          <div className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-chestnut/40 bg-navy px-4 py-3 text-sm font-medium text-canvas shadow-lg">
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-sage"
              aria-hidden="true"
            />
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="ปิดการแจ้งเตือน"
              className="ml-1 rounded p-0.5 text-canvas/70 hover:text-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-canvas"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <SubscriptionProvider>
      <SubRadarShell />
    </SubscriptionProvider>
  );
}
