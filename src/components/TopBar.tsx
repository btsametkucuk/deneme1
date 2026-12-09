import { QrCode, CalendarDays, Gamepad2, Users, BookOpen } from 'lucide-react';
import { MenuTab } from '../types';

interface TopBarProps {
  activeTab: MenuTab;
  onSelectTab: (tab: MenuTab) => void;
  onOpenShare: () => void;
}

const NAV_ITEMS: { id: MenuTab; label: string; icon: typeof CalendarDays }[] = [
  { id: 'plans', label: 'Yıllık Planlar', icon: CalendarDays },
  { id: 'games', label: 'Oyunlar', icon: Gamepad2 },
  { id: 'students', label: 'Öğrenci Takibi', icon: Users },
  { id: 'contents', label: 'İçeriklerim', icon: BookOpen },
];

export function TopBar({ activeTab, onSelectTab, onOpenShare }: TopBarProps) {
  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('plans')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded"
          >
            ÖğretmenMasası
          </button>

          {/* Zone 2: 4 clean single-line navigation links */}
          <nav aria-label="Ana Menü" className="hidden md:flex items-center gap-7">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    isActive
                      ? 'text-blue-700'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-blue-700"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action button */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onOpenShare}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 active:bg-blue-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <QrCode className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Uygulamayı Paylaş</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile bottom navigation bar (compact, <= 15% viewport) */}
      <nav
        aria-label="Mobil Menü"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 grid grid-cols-4 no-print"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center py-2.5 px-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                isActive ? 'text-blue-700 bg-blue-50/50' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4 mb-1 shrink-0" aria-hidden="true" />
              <span className="truncate max-w-full">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
