import React from 'react';
import { BookOpen, Sparkles, FileText, Tag, GraduationCap, ArrowRight, Wand2 } from 'lucide-react';
import { ExtractedLesson } from '../../types';

interface ExtractedLessonViewProps {
  lesson: ExtractedLesson;
  onNavigateToQuestions?: () => void;
  questionsCount?: number;
  onGenerateQuestions?: () => void;
  isGeneratingQuestions?: boolean;
}

function formatCleanLessonText(text: string): string {
  if (!text) return '';
  return text
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<!DOCTYPE[^>]*>/gi, '')
    .replace(/<\/?[a-z0-9_-]+[^>]*>/gi, ' ')
    .replace(/&#(\d+);/g, (_, dec) => (Number(dec) === 160 ? ' ' : String.fromCharCode(Number(dec))))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return code === 160 ? ' ' : String.fromCharCode(code);
    })
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\[ชื่อสื่อการเรียนรู้\]:[^\n]*\n?/gi, '')
    .replace(/\[คำอธิบาย\/เนื้อหาบทเรียน\]:[^\n]*\n?/gi, '')
    .replace(/\[กลุ่มสาระ\/หมวดหมู่\]:[^\n]*\n?/gi, '')
    .replace(/\[ระดับชั้นเป้าหมาย\]:[^\n]*\n?/gi, '')
    .replace(/\[คำสำคัญ\s*\(Keywords\)\]:[^\n]*\n?/gi, '')
    .replace(/\[ผู้จัดทำ\/แหล่งอ้างอิง\]:[^\n]*\n?/gi, '')
    .replace(/\[ไฟล์ต้นฉบับ\]:[^\n]*\n?/gi, '')
    .replace(/\[เนื้อหาบทเรียนที่สกัดได้จากไฟล์ต้นฉบับ\]:\s*\n?/gi, '')
    .replace(/[\u00A0\u200B\uFEFF]/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export const ExtractedLessonView: React.FC<ExtractedLessonViewProps> = ({
  lesson,
  onNavigateToQuestions,
  questionsCount = 0,
  onGenerateQuestions,
  isGeneratingQuestions = false,
}) => {
  const cleanedContent = formatCleanLessonText(lesson.rawContent || '');

  return (
    <div className="flex flex-col h-full bg-[#FFFDF7]/95 rounded-xl border border-[#7A2E1D]/35 overflow-hidden shadow-xs">
      {/* Header */}
      <div className="p-3 sm:p-4 bg-[#F8F0DC]/90 border-b border-[#7A2E1D]/25">
        <div className="flex items-start gap-2.5 sm:gap-3">
          <span className="p-2 rounded-lg bg-[#8C2418] text-[#FFF7E8] shadow-xs shrink-0 mt-0.5">
            <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-extrabold tracking-wider text-[#7A4E15] uppercase bg-[#EBD9B2] px-2 py-0.5 rounded-md border border-[#D3BC8D]">
                เนื้อหาบทเรียนที่สกัดแล้ว
              </span>
            </div>

            <h2 className="text-sm sm:text-base font-extrabold text-[#38250C] leading-snug mb-1.5">
              {lesson.title}
            </h2>

            {/* Metadata badges: ระดับชั้น, หมวดหมู่, คำสำคัญ */}
            <div className="flex flex-wrap items-center gap-1.5">
              {lesson.target_levels && lesson.target_levels.length > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FFFDF7] text-[#523A1E] border border-[#D3BC8D] text-[11px] font-bold">
                  <GraduationCap className="w-3 h-3 text-[#7A4E15]" />
                  <span>{lesson.target_levels.join(', ')}</span>
                </span>
              )}

              {lesson.categories && lesson.categories.length > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FFFDF7] text-[#523A1E] border border-[#D3BC8D] text-[11px] font-bold">
                  <Tag className="w-3 h-3 text-[#7A4E15]" />
                  <span>{lesson.categories.join(', ')}</span>
                </span>
              )}

              {lesson.keywords && lesson.keywords.length > 0 && (
                <div className="inline-flex items-center gap-1 flex-wrap">
                  {lesson.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="text-[10px] font-semibold bg-[#F4E9D5] text-[#7A4E15] px-1.5 py-0.5 rounded border border-[#DFCA9E]"
                    >
                      #{kw}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-3 sm:p-4 overflow-y-auto space-y-3 scrollbar-thin">
        {/* Objective / Summary */}
        {lesson.objective && (
          <div className="p-3 bg-[#FBF6EC] rounded-xl border border-[#E2CEAC] text-xs text-[#38250C] flex items-start gap-2 shadow-2xs">
            <Sparkles className="w-4 h-4 text-[#8C2418] shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <span className="font-extrabold text-[#8C2418]">สรุปวัตถุประสงค์: </span>
              {lesson.objective}
            </div>
          </div>
        )}

        {/* Key Points */}
        {lesson.key_points && lesson.key_points.length > 0 && (
          <div className="p-3.5 rounded-xl border border-[#E2CEAC] bg-[#FFFDF7] space-y-2 shadow-2xs">
            <h4 className="text-xs font-extrabold text-[#38250C] flex items-center gap-1.5">
              <span>สาระสำคัญ</span>
              <span className="text-[10px] text-[#7A4E15] font-semibold">({lesson.key_points.length} ข้อ)</span>
            </h4>
            <ul className="space-y-1.5 pl-0.5">
              {lesson.key_points.map((pt, idx) => (
                <li key={idx} className="text-xs text-[#38250C] flex items-start gap-2 leading-relaxed">
                  <span className="w-4 h-4 rounded-full bg-[#F0E2C6] text-[#7A4E15] font-extrabold text-[10px] flex items-center justify-center shrink-0 mt-0.5 border border-[#D3BC8D]">
                    {idx + 1}
                  </span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Cleaned Extracted Lesson Content */}
        {cleanedContent && (
          <div className="p-3.5 rounded-xl border border-[#E2CEAC] bg-[#FBF8F1] space-y-2 shadow-2xs">
            <div className="flex items-center justify-between pb-1.5 border-b border-[#E2CEAC]/80">
              <h4 className="text-xs font-extrabold text-[#38250C] flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[#7A4E15]" />
                <span>เนื้อหาบทเรียนที่สกัดได้</span>
              </h4>
              <span className="text-[10px] font-bold text-[#7A4E15] bg-[#F0E2C6]/60 px-2 py-0.5 rounded-md border border-[#D3BC8D]/60">
                {cleanedContent.length.toLocaleString()} ตัวอักษร
              </span>
            </div>
            <div className="text-xs text-[#38250C] leading-relaxed whitespace-pre-line max-h-56 overflow-y-auto pr-2 scrollbar-thin bg-[#FFFDF7] p-2.5 rounded-lg border border-[#E2CEAC]/60">
              {cleanedContent}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Guidance Banner / Actions */}
      <div className="p-2.5 sm:p-3 bg-[#F8F0DC] border-t border-[#7A2E1D]/25 flex flex-wrap items-center justify-between gap-2 text-xs text-[#38250C]">
        <div className="flex items-center gap-1.5">
          <span className="font-extrabold text-[#8C2418]">ขั้นตอนถัดไป:</span>
          <span className="text-[11px] text-[#523A1E]">
            {questionsCount > 0
              ? 'ชุดคำถามพร้อมแล้ว กดดูรายการคำถามหรือเริ่มทดลองเล่นเกม'
              : 'เลือกกลุ่มผู้เรียนและเทมเพลตในหน้า 7 (ซ้าย) แล้วกด "สร้างคำถามด้วย AI"'}
          </span>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {questionsCount > 0 && onNavigateToQuestions && (
            <button
              type="button"
              onClick={onNavigateToQuestions}
              className="px-2.5 py-1 bg-[#8C2418] hover:bg-[#A32A1C] text-[#FFF7E8] border border-[#5E4225] rounded-lg text-[11px] font-extrabold shadow-xs transition-all flex items-center gap-1 cursor-pointer"
            >
              <span>ดูรายการคำถาม ({questionsCount} ข้อ)</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          )}

          {questionsCount === 0 && onGenerateQuestions && (
            <button
              type="button"
              onClick={onGenerateQuestions}
              disabled={isGeneratingQuestions}
              className="px-3 py-1 bg-gradient-to-r from-[#8C2418] to-[#A32A1C] hover:from-[#A32A1C] hover:to-[#B83222] text-[#FFF7E8] border border-[#5E4225] rounded-lg text-[11px] font-extrabold shadow-xs transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <Wand2 className="w-3 h-3" />
              <span>{isGeneratingQuestions ? 'กำลังสร้างคำถาม...' : 'สร้างคำถามด้วย AI'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
