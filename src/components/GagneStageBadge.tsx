import React from 'react';
import { BookOpen, Award, Play, HelpCircle } from 'lucide-react';

export type GagnePhase = 'learn' | 'practice' | 'summary';

interface GagneStageBadgeProps {
  phase: GagnePhase;
  currentStepIndex: number;
  totalSteps: number;
  hintsRemaining?: number;
  onAskHint?: () => void;
  showHintButton?: boolean;
}

export const GagneStageBadge: React.FC<GagneStageBadgeProps> = ({
  phase,
  currentStepIndex,
  totalSteps,
  hintsRemaining = 3,
  onAskHint,
  showHintButton = false
}) => {
  return (
    <div className="flex items-center justify-between gap-3 p-2 bg-zinc-100 rounded-lg border border-zinc-200 text-xs">
      {/* Current Phase Indicator */}
      <div className="flex items-center gap-2">
        <span className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-black text-white font-bold text-xs">
          {phase === 'learn' && <BookOpen className="w-3.5 h-3.5" />}
          {phase === 'practice' && <Play className="w-3.5 h-3.5 fill-current" />}
          {phase === 'summary' && <Award className="w-3.5 h-3.5" />}
          <span>
            {phase === 'learn' ? 'เรียนรู้' : phase === 'practice' ? 'ฝึกปฏิบัติ' : 'สรุปผล'}
          </span>
        </span>

        <span className="text-zinc-600 font-medium">
          ข้อ {Math.min(currentStepIndex + 1, totalSteps)}/{totalSteps}
        </span>
      </div>

      {/* Progress Dots */}
      <div className="flex items-center gap-1">
        {Array.from({ length: totalSteps }).map((_, idx) => (
          <div
            key={idx}
            className={`w-2 h-2 rounded-full transition-all ${
              idx < currentStepIndex
                ? 'bg-zinc-700'
                : idx === currentStepIndex
                ? 'bg-black ring-2 ring-zinc-400 scale-125'
                : 'bg-zinc-300'
            }`}
            title={`ข้อ ${idx + 1}`}
          />
        ))}
      </div>

      {/* Hint Button */}
      {showHintButton && onAskHint && phase === 'practice' && (
        <button
          type="button"
          onClick={onAskHint}
          className="flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-zinc-200 text-zinc-900 rounded font-bold border border-zinc-300 transition-colors cursor-pointer"
          aria-label="ขอคำใบ้"
        >
          <HelpCircle className="w-3.5 h-3.5 text-zinc-700" />
          <span>ขอ Hint</span>
        </button>
      )}
    </div>
  );
};
