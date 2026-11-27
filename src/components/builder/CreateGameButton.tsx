import React from 'react';
import { Play, Sparkles, RefreshCw, RotateCcw } from 'lucide-react';
import { ExtractedLesson, DisabilityCategoryId, GameTemplateId } from '../../types';

interface CreateGameButtonProps {
  lesson: ExtractedLesson | null;
  selectedCategories: DisabilityCategoryId[];
  selectedTemplateId: GameTemplateId | null;
  questionsCount: number;
  isGeneratingQuestions: boolean;
  isGeneratingGame: boolean;
  onGenerateQuestions: () => void;
  onGenerateGame: () => void;
}

export const CreateGameButton: React.FC<CreateGameButtonProps> = ({
  lesson,
  selectedCategories,
  selectedTemplateId,
  questionsCount,
  isGeneratingQuestions,
  isGeneratingGame,
  onGenerateQuestions,
  onGenerateGame
}) => {
  const hasContent = !!lesson;
  const hasTemplate = !!selectedTemplateId;
  const hasQuestions = questionsCount > 0;

  // Stage 1: Generate Questions
  const canGenerateQuestions = hasContent && hasTemplate && !isGeneratingQuestions;

  // Stage 2: Create Game from Questions
  const canCreateGame = hasContent && hasTemplate && hasQuestions && !isGeneratingGame;

  return (
    <div className="bg-[#EBD9B2]/50 backdrop-blur-[2px] rounded-xl border border-[#7A2E1D]/35 p-3 sm:p-3.5 shadow-[0_1.5px_3px_rgba(94,66,37,0.12)] space-y-2">
      {/* Informational Guidance */}
      {!hasContent ? (
        <div className="text-[11px] sm:text-xs text-[#5C3D1E] font-extrabold bg-[#E4CF9F]/70 p-2 rounded-lg border border-[#7A2E1D]/25 text-center">
          ใส่ลิงก์ OKRP แล้วกด <span className="font-extrabold text-[#8C2418]">&quot;ถอดเนื้อหา&quot;</span>
        </div>
      ) : !hasTemplate ? (
        <div className="text-[11px] sm:text-xs text-[#5C3D1E] font-extrabold bg-[#E4CF9F]/70 p-2 rounded-lg border border-[#7A2E1D]/25 text-center">
          เลือกเทมเพลตเกมในส่วนที่ 3
        </div>
      ) : !hasQuestions ? (
        <div className="text-[11px] sm:text-xs text-[#8C2418] font-extrabold bg-[#E4CF9F]/70 p-2 rounded-lg border border-[#7A2E1D]/25 text-center">
          พร้อมสร้างคำถามด้วย AI
        </div>
      ) : (
        <div className="text-xs text-[#38250C] font-extrabold bg-[#E4CF9F]/70 p-2 rounded-lg border border-[#7A2E1D]/25 flex items-center justify-between">
          <span>คำถามพร้อมใช้งาน: <b className="text-[#8C2418]">{questionsCount} ข้อ</b></span>
          <button
            type="button"
            onClick={onGenerateQuestions}
            disabled={isGeneratingQuestions}
            className="text-[11px] font-extrabold text-[#8C2418] hover:text-[#5A140B] underline flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>สร้างใหม่</span>
          </button>
        </div>
      )}

      {/* Action Buttons */}
      {!hasQuestions ? (
        <button
          type="button"
          onClick={onGenerateQuestions}
          disabled={!canGenerateQuestions}
          className={`w-full py-2.5 px-4 rounded-xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer border ${
            canGenerateQuestions
              ? 'bg-gradient-to-r from-[#8C2418] to-[#A33224] hover:from-[#A33224] hover:to-[#8C2418] text-[#FFF7E8] border-[#5A140B] shadow-[0_2px_0_#5A140B] active:translate-y-0.5'
              : 'bg-[#D8C7A3] border-[#B09C76] text-[#8C7A58] cursor-not-allowed'
          }`}
          aria-label="ปุ่มสร้างคำถาม"
        >
          {isGeneratingQuestions ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>กำลังสร้างคำถาม...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>สร้างคำถามด้วย AI</span>
            </>
          )}
        </button>
      ) : (
        <button
          type="button"
          onClick={onGenerateGame}
          disabled={!canCreateGame}
          className={`w-full py-2.5 px-4 rounded-xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer border ${
            canCreateGame
              ? 'bg-gradient-to-r from-[#DCA446] to-[#C9933B] hover:from-[#E5BA5A] hover:to-[#DCA446] text-[#2C1A06] border-[#8C6219] shadow-[0_2px_0_#8C6219] active:translate-y-0.5'
              : 'bg-[#D8C7A3] border-[#B09C76] text-[#8C7A58] cursor-not-allowed'
          }`}
          aria-label="ปุ่มสร้างเกม"
        >
          {isGeneratingGame ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>กำลังสร้างเกม...</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-[#2C1A06]" />
              <span>สร้างเกม ({questionsCount} ข้อ)</span>
            </>
          )}
        </button>
      )}
    </div>
  );
};
