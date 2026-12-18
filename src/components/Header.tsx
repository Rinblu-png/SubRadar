import { CalendarDays, PieChart, Plus, Radar } from 'lucide-react';
import type { AppView } from '../types/subscription';

const NAV_ITEMS: { id: AppView; label: string; icon: typeof Radar }[] = [
  { id: 'radar', label: 'เรดาร์แจ้งเตือน', icon: Radar },
  { id: 'calendar', label: 'ปฏิทินวันตัดรอบ', icon: CalendarDays },
  { id: 'insights', label: 'สรุปค่าใช้จ่าย', icon: PieChart },
];

export function Header({
  activeView,
  onChangeView,
  onOpenAddModal,
}: {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  onOpenAddModal: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-navy/15 bg-navy text-canvas shadow-xs">
      <div className="mx-auto flex max-w-5xl flex-col gap-2.5 px-4 py-3 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-chestnut text-canvas">
              <Radar className="h-4 w-4" aria-hidden="true" />
            </div>
            <h1
              translate="no"
              className="text-base font-semibold tracking-tight text-canvas"
            >
              SubRadar
            </h1>
          </div>

          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-chestnut px-3 py-1.5 text-sm font-medium text-surface transition-colors duration-150 hover:bg-chestnut-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-canvas focus-visible:ring-offset-2 focus-visible:ring-offset-navy md:hidden"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>เพิ่มแพ็กเกจ</span>
          </button>
        </div>

        <nav
          aria-label="มุมมองหลัก"
          className="flex items-center gap-1 rounded-lg bg-white/10 p-1"
        >
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeView === id;
            return (
              <button
                key={id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onChangeView(id)}
                className={`flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-canvas sm:px-3 sm:text-sm md:flex-none ${
                  isActive
                    ? 'bg-canvas text-navy shadow-xs'
                    : 'text-canvas/80 hover:bg-white/10 hover:text-canvas'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onOpenAddModal}
          className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-chestnut px-3 py-1.5 text-sm font-medium text-surface transition-colors duration-150 hover:bg-chestnut-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-canvas focus-visible:ring-offset-2 focus-visible:ring-offset-navy md:inline-flex"
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>เพิ่มแพ็กเกจ</span>
        </button>
      </div>
    </header>
  );
}
