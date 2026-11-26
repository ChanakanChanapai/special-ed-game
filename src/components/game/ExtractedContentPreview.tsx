import React from 'react';
import { 
  FileText, 
  CheckCircle2, 
  BookOpen, 
  Sparkles, 
  Layers, 
  Check, 
  ArrowRight,
  Info
} from 'lucide-react';
import { ExtractedLesson, GameTemplateId } from '../../types';

interface ExtractedContentPreviewProps {
  lesson: ExtractedLesson;
  onSelectTemplate?: (templateId: GameTemplateId) => void;
  selectedTemplateId?: GameTemplateId | null;
}

export const ExtractedContentPreview: React.FC<ExtractedContentPreviewProps> = ({
  lesson,
  onSelectTemplate,
  selectedTemplateId
}) => {
  return (
    <div className="flex flex-col h-full bg-white rounded-xl border border-zinc-200 overflow-hidden shadow-xs">
      {/* Top Header */}
      <div className="p-4 sm:p-5 bg-zinc-50 border-b border-zinc-200">
        <div className="flex items-center justify-between gap-3 mb-2 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-zinc-900 text-white shadow-2xs">
              <BookOpen className="w-5 h-5" />
            </span>
            <div>
              <span className="text-[11px] font-bold tracking-wider text-zinc-700 uppercase bg-zinc-200/80 px-2 py-0.5 rounded-full">
                เนื้อหาที่ถอดได้สำเร็จ
              </span>
              <h2 className="text-base sm:text-lg font-bold text-zinc-900 line-clamp-1 mt-0.5">
                {lesson.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-zinc-100 text-zinc-900 border border-zinc-300">
              <Check className="w-3.5 h-3.5" />
              สกัดได้ {lesson.items.length} ข้อ
            </span>
            {lesson.recommendation?.contentLength && (
              <span className="px-2 py-1 rounded-full text-xs font-medium bg-zinc-100 text-zinc-600 border border-zinc-200">
                เนื้อหา: {lesson.recommendation.contentLength === 'high' ? 'แน่นมาก' : lesson.recommendation.contentLength === 'medium' ? 'ปานกลาง' : 'สั้นกระชับ'}
              </span>
            )}
          </div>
        </div>

        {/* Objective / Summary Note */}
        {lesson.objective && (
          <div className="mt-3 p-3 bg-white rounded-lg border border-zinc-200 text-xs sm:text-sm text-zinc-700 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-zinc-900 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <span className="font-semibold text-zinc-900">สรุปใจความสำคัญ: </span>
              {lesson.objective}
            </div>
          </div>
        )}

        {/* AI Recommendations Bar */}
        {lesson.recommendation?.recommendedTemplates && lesson.recommendation.recommendedTemplates.length > 0 && onSelectTemplate && (
          <div className="mt-3 pt-2.5 border-t border-zinc-200 flex items-center gap-2 flex-wrap text-xs">
            <span className="font-semibold text-zinc-700 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-zinc-900" />
              เกมที่แนะนำ:
            </span>
            {lesson.recommendation.recommendedTemplates.slice(0, 3).map((rec) => {
              const isSelected = selectedTemplateId === rec.templateId;
              return (
                <button
                  key={rec.templateId}
                  type="button"
                  onClick={() => onSelectTemplate(rec.templateId)}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? 'bg-zinc-900 text-white shadow-xs'
                      : 'bg-white hover:bg-zinc-100 text-zinc-700 border border-zinc-200'
                  }`}
                >
                  <span>{rec.name}</span>
                  {isSelected && <Check className="w-3 h-3 text-white" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Scrollable Questions & Items List */}
      <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4 max-h-[calc(100vh-16rem)] scrollbar-thin">
        <div className="flex items-center justify-between text-xs text-zinc-500 px-1">
          <span className="font-medium">รายการคำถามและตัวเลือกที่สกัดมา ({lesson.items.length} ข้อ)</span>
          <span>เลื่อนดูด้านล่าง ↓</span>
        </div>

        {lesson.items.map((item, idx) => (
          <div
            key={item.id || idx}
            className="p-4 rounded-xl border border-zinc-200 bg-white hover:border-zinc-300 transition-all shadow-2xs space-y-3"
          >
            {/* Question Header */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-md bg-zinc-100 text-zinc-800 text-xs font-bold flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <h3 className="text-sm sm:text-base font-bold text-zinc-900 leading-snug">
                  {item.title}
                </h3>
              </div>
              <span className="text-[11px] font-medium text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded-full shrink-0">
                {item.category === 'vocab' ? 'คำศัพท์' : item.category === 'situation' ? 'หมวดหมู่' : 'คำถาม'}
              </span>
            </div>

            {/* Choices Grid (if MCQ) */}
            {item.choices && item.choices.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {item.choices.map((choice, cIdx) => {
                  const isCorrect = choice.id === item.correctChoiceId || choice.text === item.description;
                  return (
                    <div
                      key={choice.id || cIdx}
                      className={`p-2.5 rounded-lg border text-xs sm:text-sm font-medium flex items-center justify-between gap-2 transition-colors ${
                        isCorrect
                          ? 'bg-zinc-100 border-zinc-900 text-zinc-900 font-bold ring-1 ring-zinc-900'
                          : 'bg-white border-zinc-200 text-zinc-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                          isCorrect ? 'bg-zinc-900 text-white' : 'bg-zinc-200 text-zinc-700'
                        }`}>
                          {['ก', 'ข', 'ค', 'ง'][cIdx] || cIdx + 1}
                        </span>
                        <span>{choice.text}</span>
                      </div>
                      {isCorrect && (
                        <span className="text-[11px] text-zinc-900 font-bold shrink-0 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-zinc-900" />
                          คำตอบถูก
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pairs preview if matching game */}
            {(item as any).pairs && (item as any).pairs.length > 0 && (
              <div className="space-y-1.5 pt-1">
                {(item as any).pairs.map((p: any, pIdx: number) => (
                  <div key={p.pair_id || pIdx} className="p-2 rounded-lg bg-zinc-50 border border-zinc-200 text-xs flex items-center justify-between">
                    <span className="font-semibold text-zinc-800">{p.left?.text}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-zinc-400" />
                    <span className="text-zinc-600">{p.right?.text}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Missing word preview if fill_in_blank */}
            {item.missingLetterWord && (
              <div className="p-2.5 rounded-lg bg-zinc-100 border border-zinc-300 text-xs text-zinc-900 font-medium flex items-center gap-2">
                <span className="font-semibold">คำตอบที่ถูกต้อง:</span>
                <span className="font-bold underline">{item.missingLetterWord}</span>
              </div>
            )}

            {/* Explanation Note */}
            {item.description && !item.choices?.some(c => c.text === item.description) && (
              <div className="p-2.5 rounded-lg bg-zinc-50 border border-zinc-200/80 text-xs text-zinc-600 flex items-start gap-1.5">
                <Info className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <span className="font-semibold text-zinc-700">คำอธิบาย: </span>
                  {item.description}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Bottom Sticky Action Banner */}
      <div className="p-3 sm:p-4 bg-zinc-50 border-t border-zinc-200 flex items-center justify-between text-xs text-zinc-600">
        <div className="flex items-center gap-2">
          <span className="text-base">👈</span>
          <span>
            <strong className="text-zinc-900">ขั้นตอนถัดไป:</strong> เลือกประเภทผู้เรียน และเทมเพลตเกมที่แถบด้านซ้าย แล้วกด <strong>"สร้างเกม"</strong>
          </span>
        </div>
      </div>
    </div>
  );
};

