import React, { useState, useRef } from 'react';
import { FileText, Check, RefreshCw, AlertCircle, Link2, UploadCloud, X } from 'lucide-react';
import { ExtractedLesson } from '../../types';
import { validateSourceUrl, extractOnlyContent } from '../../services/gameService';

type InputMode = 'url' | 'file';

interface ContentSectionProps {
  lesson: ExtractedLesson | null;
  onLessonChange: (lesson: ExtractedLesson | null) => void;
  isExtracting: boolean;
  setIsExtracting: (val: boolean) => void;
}

export const ContentSection: React.FC<ContentSectionProps> = ({
  lesson,
  onLessonChange,
  isExtracting,
  setIsExtracting
}) => {
  const [mode, setMode] = useState<InputMode>('url');
  const [urlInput, setUrlInput] = useState<string>('');
  const [textInput, setTextInput] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<{
    name: string;
    type: string;
    base64: string;
    size: number;
  } | null>(null);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [extractionStatus, setExtractionStatus] = useState<{ text: string; percent: number }>({
    text: '',
    percent: 0
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 50 * 1024 * 1024) {
      setErrorMessage('ไฟล์มีขนาดใหญ่เกิน 50MB กรุณาเลือกไฟล์ที่มีขนาดเล็กลง');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setSelectedFile({
        name: file.name,
        type: file.type || 'application/octet-stream',
        base64: reader.result as string,
        size: file.size
      });
      setErrorMessage(null);
    };
    reader.onerror = () => {
      setErrorMessage('ไม่สามารถอ่านไฟล์ได้ กรุณาลองใหม่อีกครั้ง');
    };
    reader.readAsDataURL(file);
  };

  const handleExtract = async () => {
    setErrorMessage(null);
    let extractPayload: any = {};

    if (mode === 'url') {
      const validation = validateSourceUrl(urlInput);
      if (!validation.isValid) {
        setErrorMessage(validation.errorMessage || 'URL ไม่ถูกต้อง กรุณาใส่ลิงก์ OKRP ที่ถูกต้อง');
        return;
      }
      extractPayload = { url: urlInput.trim() };
    } else if (mode === 'file') {
      if (!selectedFile) {
        setErrorMessage('กรุณาเลือกไฟล์เอกสาร (PDF, EPUB, รูปภาพ หรือ TXT) ที่ต้องการอัปโหลด');
        return;
      }
      extractPayload = {
        file: {
          name: selectedFile.name,
          type: selectedFile.type,
          base64: selectedFile.base64
        }
      };
    }

    setIsExtracting(true);
    setExtractionStatus({ text: 'กำลังเชื่อมต่อและเริ่มสกัดเนื้อหา...', percent: 10 });

    try {
      const extracted = await extractOnlyContent(extractPayload, (statusText, percent) => {
        setExtractionStatus({ text: statusText, percent });
      });
      onLessonChange(extracted);
    } catch (err: any) {
      setErrorMessage(err?.message || (typeof err === 'string' ? err : 'เกิดข้อผิดพลาดในการถอดเนื้อหา'));
    } finally {
      setIsExtracting(false);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <section className="bg-[#FBF6E9] rounded-2xl border-2 border-[#5E4225] p-3.5 sm:p-4 shadow-[0_2.5px_0_#5E4225]" aria-labelledby="section-1-heading">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#DCA446] to-[#A07026] text-[#2C1A06] border border-[#5E4225] text-xs font-extrabold flex items-center justify-center shadow-xs">
            1
          </span>
          <h2 id="section-1-heading" className="text-sm sm:text-base font-extrabold text-[#38250C] flex items-center gap-1.5">
            เนื้อหาบทเรียน
          </h2>
        </div>
        {lesson && (
          <span className="text-xs font-extrabold text-[#38250C] bg-[#EBD9B2] px-2.5 py-0.5 rounded-full border border-[#5E4225]">
            {lesson.items.length} รายการ
          </span>
        )}
      </div>

      {/* Input Mode Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-[#EBD9B2] rounded-xl mb-3 border border-[#5E4225] max-w-fit">
        <button
          type="button"
          onClick={() => {
            setMode('url');
            if (errorMessage) setErrorMessage(null);
          }}
          disabled={isExtracting}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
            mode === 'url'
              ? 'bg-[#DCA446] text-[#2C1A06] shadow-xs'
              : 'text-[#5E4225] hover:text-[#38250C]'
          }`}
        >
          <Link2 className="w-3.5 h-3.5" />
          <span>ลิงก์ OKRP</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMode('file');
            if (errorMessage) setErrorMessage(null);
          }}
          disabled={isExtracting}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
            mode === 'file'
              ? 'bg-[#DCA446] text-[#2C1A06] shadow-xs'
              : 'text-[#5E4225] hover:text-[#38250C]'
          }`}
        >
          <UploadCloud className="w-3.5 h-3.5" />
          <span>อัปโหลดไฟล์</span>
        </button>
      </div>

      {/* Mode 1: URL Input Form */}
      {mode === 'url' && (
        <div className="mb-2">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="url"
              value={urlInput}
              onChange={e => {
                setUrlInput(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder="วางลิงก์ OKRP (เช่น http://okrp.in.th/...)"
              className="flex-1 px-3.5 py-2 text-sm bg-[#FFFDF7] border-2 border-[#8A6A45] rounded-xl text-[#38250C] focus:bg-white focus:border-[#5E4225] focus:outline-none focus:ring-2 focus:ring-[#DCA446]/40 placeholder-[#A68A65]"
              aria-label="ช่องกรอกลิงก์ OKRP"
              disabled={isExtracting}
            />
            <button
              type="button"
              onClick={handleExtract}
              disabled={isExtracting || !urlInput.trim()}
              className="px-5 py-2 bg-gradient-to-r from-[#DCA446] to-[#C9933B] hover:from-[#E5BA5A] hover:to-[#DCA446] disabled:bg-[#D8C7A3] disabled:text-[#8C7A58] text-[#2C1A06] text-sm font-extrabold border-2 border-[#5E4225] rounded-xl shadow-[0_2px_0_#5E4225] active:translate-y-0.5 flex items-center justify-center gap-2 transition-all shrink-0 cursor-pointer disabled:cursor-not-allowed"
            >
              {isExtracting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>กำลังถอด...</span>
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4" />
                  <span>ถอดเนื้อหา</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Mode 2: File Upload Form */}
      {mode === 'file' && (
        <div className="mb-2 space-y-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            accept=".pdf,.epub,.txt,.md,.json,.jpg,.jpeg,.png,.webp"
            className="hidden"
            disabled={isExtracting}
          />

          {!selectedFile ? (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="no-page-flip border-2 border-dashed border-[#8A6A45] hover:border-[#5E4225] rounded-xl p-5 flex flex-col items-center justify-center gap-1.5 bg-[#F4E9D2] hover:bg-[#EBD9B2] transition-colors cursor-pointer text-center"
            >
              <UploadCloud className="w-6 h-6 text-[#5E4225]" />
              <div className="text-xs font-extrabold text-[#38250C]">
                เลือกไฟล์ หรือลากไฟล์มาวาง
              </div>
              <div className="text-[11px] text-[#7A4E15]">
                PDF, EPUB, รูปภาพ, TXT (สูงสุด 50MB)
              </div>
            </div>
          ) : (
            <div className="p-3 bg-[#FFFDF7] border-2 border-[#8A6A45] rounded-xl flex items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="w-5 h-5 text-[#5E4225] shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-[#38250C] truncate">
                    {selectedFile.name}
                  </div>
                  <div className="text-[11px] text-[#7A4E15]">
                    {formatFileSize(selectedFile.size)}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  disabled={isExtracting}
                  className="p-1 text-zinc-400 hover:text-red-600 rounded-md transition-colors cursor-pointer"
                  title="ยกเลิกไฟล์"
                >
                  <X className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleExtract}
                  disabled={isExtracting}
                  className="px-4 py-1.5 bg-gradient-to-r from-[#DCA446] to-[#C9933B] hover:from-[#E5BA5A] hover:to-[#DCA446] disabled:bg-[#D8C7A3] disabled:text-[#8C7A58] text-[#2C1A06] text-xs font-extrabold border-2 border-[#5E4225] rounded-xl shadow-[0_2px_0_#5E4225] flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {isExtracting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>กำลังสกัด...</span>
                    </>
                  ) : (
                    <>
                      <FileText className="w-3.5 h-3.5" />
                      <span>ถอดเนื้อหาไฟล์</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Error Message */}
      {errorMessage && (
        <div className="mb-3 p-3 bg-[#FBEBEB] border-2 border-[#A03D37] rounded-xl text-xs text-[#6B1813] flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-[#A03D37] shrink-0 mt-0.5" />
          <span className="font-extrabold">{errorMessage}</span>
        </div>
      )}

      {/* Realtime Extraction Progress Indicator */}
      {isExtracting && (
        <div className="p-3.5 bg-[#FFFDF7] border-2 border-[#8A6A45] rounded-xl mb-3 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 min-w-0">
              <RefreshCw className="w-4 h-4 text-[#5E4225] animate-spin shrink-0" />
              <span className="text-xs font-extrabold text-[#38250C] truncate">
                {extractionStatus.text || 'กำลังเชื่อมต่อและประมวลผลบทเรียน...'}
              </span>
            </div>
            <span className="text-xs font-extrabold text-[#38250C] tabular-nums shrink-0">
              {extractionStatus.percent}%
            </span>
          </div>

          {/* Realtime Animated Progress Bar */}
          <div className="w-full bg-[#EBD9B2] h-2 rounded-full overflow-hidden border border-[#8A6A45]/30">
            <div
              className="bg-gradient-to-r from-[#DCA446] to-[#A07026] h-full rounded-full transition-all duration-300 ease-out"
              style={{ width: `${Math.max(6, extractionStatus.percent)}%` }}
            />
          </div>
        </div>
      )}

      {/* Concise Success Banner when Extracted */}
      {lesson && !isExtracting && (
        <div className="mt-2.5 p-2.5 bg-[#FFFDF7] border-2 border-[#5E4225] rounded-xl flex items-center justify-between text-xs font-extrabold text-[#38250C]">
          <div className="flex items-center gap-2 truncate">
            <Check className="w-4 h-4 text-[#2C6E3B] shrink-0" />
            <span className="truncate">ถอดเนื้อหาสำเร็จ: {lesson.title} ({lesson.items.length} รายการ)</span>
          </div>
          <button
            type="button"
            onClick={() => onLessonChange(null)}
            className="text-[11px] font-extrabold text-[#7A4E15] hover:text-[#38250C] underline shrink-0 cursor-pointer ml-2"
          >
            ถอดใหม่
          </button>
        </div>
      )}
    </section>
  );
};
