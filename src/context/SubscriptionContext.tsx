import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { createMockSubscriptions } from '../data/mockSubscriptions';
import type {
  Subscription,
  SubscriptionStatus,
} from '../types/subscription';
import {
  diffCalendarDays,
  rollSubscriptionCycle,
  toLocalISODate,
  toMonthlyCost,
  toYearlyCost,
} from '../utils/subscriptionMath';

const STORAGE_KEY = 'subradar_subscriptions_v1';

function loadInitialSubscriptions(): Subscription[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createMockSubscriptions();
    }
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && parsed.length >= 0) {
      return parsed as Subscription[];
    }
  } catch {
    // Fallback to mock seed when storage is unavailable or corrupted
  }
  return createMockSubscriptions();
}

export interface SubscriptionMetrics {
  monthlyTotal: number;
  yearlyTotal: number;
  dueIn7DaysCount: number;
  dueIn7DaysTotal: number;
  trialCount: number;
  cancelSoonCount: number;
  cancelSoonMonthlySavings: number;
  activeCount: number;
}

interface SubscriptionContextValue {
  state: {
    subscriptions: Subscription[];
    selectedId: string | null;
    todayIso: string;
    toastMessage: string | null;
  };
  meta: {
    selectedSubscription: Subscription | null;
    metrics: SubscriptionMetrics;
  };
  actions: {
    selectSubscription: (id: string | null) => void;
    addSubscription: (sub: Omit<Subscription, 'id'>) => void;
    updateSubscription: (sub: Subscription) => void;
    deleteSubscription: (id: string) => void;
    updateStatus: (id: string, status: SubscriptionStatus) => void;
    toggleChecklistItem: (subId: string, itemId: string) => void;
    addChecklistItem: (subId: string, label: string) => void;
    removeChecklistItem: (subId: string, itemId: string) => void;
    markPaidAndRoll: (id: string) => void;
    resetToDemoData: () => void;
    showToast: (message: string) => void;
    dismissToast: () => void;
  };
}

const SubscriptionContext = createContext<SubscriptionContextValue | null>(null);

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const [todayIso] = useState<string>(() => toLocalISODate());
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(() =>
    loadInitialSubscriptions()
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(subscriptions));
    } catch {
      // Ignore storage quota or private mode errors
    }
  }, [subscriptions]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  const dismissToast = useCallback(() => {
    setToastMessage(null);
  }, []);

  const selectSubscription = useCallback((id: string | null) => {
    setSelectedId(id);
  }, []);

  const addSubscription = useCallback(
    (sub: Omit<Subscription, 'id'>) => {
      const id = `sub-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const created: Subscription = { ...sub, id };
      setSubscriptions((prev) => [created, ...prev]);
      setSelectedId(id);
      setToastMessage(`เพิ่มแพ็กเกจ ${created.name} แล้ว`);
    },
    []
  );

  const updateSubscription = useCallback((updated: Subscription) => {
    setSubscriptions((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
    setToastMessage(`บันทึกการแก้ไข ${updated.name} แล้ว`);
  }, []);

  const deleteSubscription = useCallback((id: string) => {
    setSubscriptions((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) {
        setToastMessage(`ลบรายการ ${target.name} แล้ว`);
      }
      return prev.filter((item) => item.id !== id);
    });
    setSelectedId((current) => (current === id ? null : current));
  }, []);

  const updateStatus = useCallback((id: string, status: SubscriptionStatus) => {
    setSubscriptions((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item))
    );
  }, []);

  const toggleChecklistItem = useCallback((subId: string, itemId: string) => {
    setSubscriptions((prev) =>
      prev.map((sub) => {
        if (sub.id !== subId) return sub;
        return {
          ...sub,
          checklist: sub.checklist.map((item) =>
            item.id === itemId ? { ...item, done: !item.done } : item
          ),
        };
      })
    );
  }, []);

  const addChecklistItem = useCallback((subId: string, label: string) => {
    const trimmed = label.trim();
    if (!trimmed) return;
    setSubscriptions((prev) =>
      prev.map((sub) => {
        if (sub.id !== subId) return sub;
        return {
          ...sub,
          checklist: [
            ...sub.checklist,
            { id: `chk-${Date.now()}`, label: trimmed, done: false },
          ],
        };
      })
    );
  }, []);

  const removeChecklistItem = useCallback((subId: string, itemId: string) => {
    setSubscriptions((prev) =>
      prev.map((sub) => {
        if (sub.id !== subId) return sub;
        return {
          ...sub,
          checklist: sub.checklist.filter((item) => item.id !== itemId),
        };
      })
    );
  }, []);

  const markPaidAndRoll = useCallback((id: string) => {
    setSubscriptions((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const rolled = rollSubscriptionCycle(item);
        setToastMessage(`ต่อรอบ ${item.name} ไปยังรอบถัดไปแล้ว`);
        return rolled;
      })
    );
  }, []);

  const resetToDemoData = useCallback(() => {
    const fresh = createMockSubscriptions(todayIso);
    setSubscriptions(fresh);
    setSelectedId(null);
    setToastMessage('รีเซ็ตกลับเป็นข้อมูลตัวอย่างเรียบร้อยแล้ว');
  }, [todayIso]);

  const subscriptionMap = useMemo(() => {
    const map = new Map<string, Subscription>();
    for (const item of subscriptions) {
      map.set(item.id, item);
    }
    return map;
  }, [subscriptions]);

  const selectedSubscription = selectedId
    ? (subscriptionMap.get(selectedId) ?? null)
    : null;

  const metrics = useMemo<SubscriptionMetrics>(() => {
    let monthlyTotal = 0;
    let yearlyTotal = 0;
    let dueIn7DaysCount = 0;
    let dueIn7DaysTotal = 0;
    let trialCount = 0;
    let cancelSoonCount = 0;
    let cancelSoonMonthlySavings = 0;
    let activeCount = 0;

    for (const sub of subscriptions) {
      if (sub.status === 'paused') continue;
      activeCount += 1;

      const monthly = toMonthlyCost(sub.price, sub.billingCycle);
      monthlyTotal += monthly;
      yearlyTotal += toYearlyCost(sub.price, sub.billingCycle);

      const daysLeft = diffCalendarDays(sub.nextBillingDate, todayIso);
      if (daysLeft <= 7) {
        dueIn7DaysCount += 1;
        dueIn7DaysTotal += sub.price;
      }

      if (sub.status === 'trial') {
        trialCount += 1;
      }
      if (sub.status === 'cancel_soon') {
        cancelSoonCount += 1;
        cancelSoonMonthlySavings += monthly;
      }
    }

    return {
      monthlyTotal,
      yearlyTotal,
      dueIn7DaysCount,
      dueIn7DaysTotal,
      trialCount,
      cancelSoonCount,
      cancelSoonMonthlySavings,
      activeCount,
    };
  }, [subscriptions, todayIso]);

  const value = useMemo<SubscriptionContextValue>(
    () => ({
      state: {
        subscriptions,
        selectedId,
        todayIso,
        toastMessage,
      },
      meta: {
        selectedSubscription,
        metrics,
      },
      actions: {
        selectSubscription,
        addSubscription,
        updateSubscription,
        deleteSubscription,
        updateStatus,
        toggleChecklistItem,
        addChecklistItem,
        removeChecklistItem,
        markPaidAndRoll,
        resetToDemoData,
        showToast,
        dismissToast,
      },
    }),
    [
      subscriptions,
      selectedId,
      todayIso,
      toastMessage,
      selectedSubscription,
      metrics,
      selectSubscription,
      addSubscription,
      updateSubscription,
      deleteSubscription,
      updateStatus,
      toggleChecklistItem,
      addChecklistItem,
      removeChecklistItem,
      markPaidAndRoll,
      resetToDemoData,
      showToast,
      dismissToast,
    ]
  );

  return (
    <SubscriptionContext value={value}>{children}</SubscriptionContext>
  );
}

export function useSubscriptions() {
  const ctx = use(SubscriptionContext);
  if (!ctx) {
    throw new Error('useSubscriptions must be used within SubscriptionProvider');
  }
  return ctx;
}
