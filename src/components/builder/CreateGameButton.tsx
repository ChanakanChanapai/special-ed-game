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
    <div className="bg-[#FBF6E9] rounded-2xl border-2 border-[#5E4225] p-3.5 sm:p-4 shadow-[0_2.5px_0_#5E4225] space-y-2.5">
      {/* Informational Guidance */}
      {!hasContent ? (
        <div className="text-xs text-[#5C3D1E] font-extrabold bg-[#EBD9B2] p-2.5 rounded-xl border border-[#5E4225] text-center">
          ใส่ลิงก์ OKRP แล้วกด <span className="font-extrabold text-[#38250C]">&quot;ถอดเนื้อหา&quot;</span>
        </div>
      ) : !hasTemplate ? (
        <div className="text-xs text-[#5C3D1E] font-extrabold bg-[#EBD9B2] p-2.5 rounded-xl border border-[#5E4225] text-center">
          เลือกเทมเพลตเกมในส่วนที่ 3
        </div>
      ) : !hasQuestions ? (
        <div className="text-xs text-[#5C3D1E] font-extrabold bg-[#EBD9B2] p-2.5 rounded-xl border border-[#5E4225] text-center">
          พร้อมสร้างคำถาม
        </div>
      ) : (
        <div className="text-xs text-[#38250C] font-extrabold bg-[#EBD9B2] p-2.5 rounded-xl border border-[#5E4225] flex items-center justify-between">
          <span>คำถาม: <b>{questionsCount} ข้อ</b></span>
          <button
            type="button"
            onClick={onGenerateQuestions}
            disabled={isGeneratingQuestions}
            className="text-[11px] font-extrabold text-[#7A4E15] hover:text-[#38250C] underline flex items-center gap-1 cursor-pointer"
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
          className={`w-full py-3 px-6 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer border-2 ${
            canGenerateQuestions
              ? 'bg-gradient-to-r from-[#DCA446] to-[#C9933B] hover:from-[#E5BA5A] hover:to-[#DCA446] text-[#2C1A06] border-[#5E4225] shadow-[0_2.5px_0_#5E4225] active:translate-y-0.5'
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
          className={`w-full py-3 px-6 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer border-2 ${
            canCreateGame
              ? 'bg-gradient-to-r from-[#25456E] to-[#1D3759] hover:from-[#2D5385] hover:to-[#25456E] text-white border-[#5E4225] shadow-[0_2.5px_0_#5E4225] active:translate-y-0.5'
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
              <Play className="w-4 h-4 fill-white" />
              <span>สร้างเกม ({questionsCount} ข้อ)</span>
            </>
          )}
        </button>
      )}
    </div>
  );
};
