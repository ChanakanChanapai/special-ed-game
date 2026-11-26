import React from 'react';
import { HelpCircle, Gamepad2, Sparkles, Columns2, Maximize } from 'lucide-react';
import { BearMascot } from './BearMascot';

export type AppView = 'builder' | 'showcase';

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenHelpModal?: () => void;
  activeStepSummary?: string;
  isPlayingGame?: boolean;
  isExpandedFullWidth?: boolean;
  onToggleExpandFullWidth?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  isPlayingGame = false,
  isExpandedFullWidth = false,
  onToggleExpandFullWidth
}) => {
  return (
    <header className="h-14 border-b border-zinc-200 bg-white sticky top-0 z-30 px-3 sm:px-4 lg:px-6 flex items-center justify-between gap-3 sm:gap-4">
      {/* Brand & Mascot */}
      <div className="flex items-center gap-2.5 shrink-0">
        <BearMascot expression="normal" size={32} />
        <h1 className="text-sm sm:text-base font-bold text-zinc-900 tracking-tight leading-none hidden sm:inline">
          ระบบสร้างเกมการศึกษา
        </h1>
        <h1 className="text-sm font-bold text-zinc-900 tracking-tight leading-none sm:hidden">
          สร้างเกม
        </h1>
      </div>

      {/* Navigation Tabs (แยก หน้าตัวอย่างเทมเพลตเกม เป็นหน้าแรก กับ หน้าสร้างเกม) */}
      <nav className="flex items-center bg-zinc-100 p-1 rounded-xl border border-zinc-200">
        <button
          type="button"
          onClick={() => onNavigate('showcase')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            currentView === 'showcase'
              ? 'bg-zinc-900 text-white shadow-xs'
              : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/60'
          }`}
          title="หน้ารวมตัวอย่างเทมเพลตเกมทั้ง 7 รูปแบบ"
        >
          <Gamepad2 className="w-3.5 h-3.5" />
          <span>ตัวอย่างเกม</span>
          <span
            className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
              currentView === 'showcase' ? 'bg-zinc-800 text-zinc-200' : 'bg-zinc-200 text-zinc-700'
            }`}
          >
            7
          </span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('builder')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            currentView === 'builder'
              ? 'bg-zinc-900 text-white shadow-xs'
              : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/60'
          }`}
          title="หน้าสร้างเกม"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>สร้างเกม</span>
        </button>
      </nav>

      {/* Right spacer */}
      <div className="w-8 shrink-0" />
    </header>
  );
};
