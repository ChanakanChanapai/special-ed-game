import React from 'react';
import { BookOpen, Sparkles, FileText, Tag, GraduationCap, ArrowRight } from 'lucide-react';
import { ExtractedLesson } from '../../types';

interface ExtractedLessonViewProps {
  lesson: ExtractedLesson;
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

export const ExtractedLessonView: React.FC<ExtractedLessonViewProps> = ({ lesson }) => {
  const cleanedContent = formatCleanLessonText(lesson.rawContent || '');
  return (
    <div className="flex flex-col h-full bg-white rounded-xl border border-zinc-200 overflow-hidden shadow-xs">
      {/* Header */}
      <div className="p-4 sm:p-5 bg-zinc-50 border-b border-zinc-200">
        <div className="flex items-start gap-3">
          <span className="p-2 rounded-lg bg-zinc-900 text-white shadow-2xs shrink-0 mt-0.5">
            <BookOpen className="w-5 h-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[11px] font-bold tracking-wider text-zinc-700 uppercase bg-zinc-200/80 px-2 py-0.5 rounded-full">
                บทเรียน
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-zinc-900">
                {lesson.title}
              </h2>

              {/* Metadata badges: ระดับชั้น, วิชา, #Keywords ย้ายมาไว้หลังชื่อ Topic */}
              {lesson.target_levels && lesson.target_levels.length > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-zinc-100 text-zinc-800 border border-zinc-300 text-xs font-semibold">
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>{lesson.target_levels.join(', ')}</span>
                </span>
              )}

              {lesson.categories && lesson.categories.length > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-zinc-100 text-zinc-800 border border-zinc-300 text-xs font-semibold">
                  <Tag className="w-3.5 h-3.5" />
                  <span>{lesson.categories.join(', ')}</span>
                </span>
              )}

              {lesson.keywords && lesson.keywords.length > 0 && (
                <div className="inline-flex items-center gap-1 flex-wrap">
                  {lesson.keywords.map(kw => (
                    <span key={kw} className="text-[11px] font-medium bg-zinc-50 text-zinc-600 px-2 py-0.5 rounded border border-zinc-200">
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
      <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4 max-h-[calc(100vh-14rem)] scrollbar-thin">
        {/* Objective / Summary */}
        {lesson.objective && (
          <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-200 text-xs text-zinc-800 flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-zinc-900 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <span className="font-bold text-zinc-900">สรุป: </span>
              {lesson.objective}
            </div>
          </div>
        )}

        {/* Key Points */}
        {lesson.key_points && lesson.key_points.length > 0 && (
          <div className="p-3.5 rounded-xl border border-zinc-200 bg-white space-y-2">
            <h4 className="text-xs font-bold text-zinc-900 flex items-center gap-1.5">
              <span>สาระสำคัญ</span>
            </h4>
            <ul className="space-y-1.5 pl-1">
              {lesson.key_points.map((pt, idx) => (
                <li key={idx} className="text-xs text-zinc-700 flex items-start gap-2 leading-relaxed">
                  <span className="w-4 h-4 rounded-full bg-zinc-100 text-zinc-800 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5 border border-zinc-300">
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
          <div className="p-3.5 rounded-xl border border-zinc-200 bg-zinc-50/50 space-y-2">
            <div className="flex items-center justify-between pb-1.5 border-b border-zinc-200">
              <h4 className="text-xs font-bold text-zinc-900 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-zinc-700" />
                <span>เนื้อหาบทเรียนที่สกัดได้</span>
              </h4>
              <span className="text-[11px] font-semibold text-zinc-500">
                {cleanedContent.length.toLocaleString()} ตัวอักษร
              </span>
            </div>
            <div className="text-xs text-zinc-700 leading-relaxed whitespace-pre-line max-h-96 overflow-y-auto pr-2 scrollbar-thin">
              {cleanedContent}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Guidance Banner */}
      <div className="p-3 sm:p-4 bg-zinc-100 border-t border-zinc-200 flex items-center justify-between text-xs text-zinc-700">
        <div className="flex items-center gap-2">
          <span className="font-bold text-zinc-900">👈 ขั้นตอนถัดไป:</span>
          <span>เลือกประเภทผู้เรียนในส่วนที่ 2 และเทมเพลตเกมในส่วนที่ 3 แล้วกด <b>"สร้างคำถาม"</b></span>
        </div>
      </div>
    </div>
  );
};
