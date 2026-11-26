import React from 'react';
import { Star, FileSpreadsheet, RotateCcw, X } from 'lucide-react';
import { PlayLogEntry, GameConfig } from '../../types';
import { BearMascot } from '../BearMascot';

interface GameSummaryModalProps {
  config: GameConfig;
  logs: PlayLogEntry[];
  onRestart: () => void;
  onClose: () => void;
}

export const GameSummaryModal: React.FC<GameSummaryModalProps> = ({
  config,
  logs,
  onRestart,
  onClose
}) => {
  const totalQuestions = logs.length || 1;
  const correctCount = logs.filter(l => l.isCorrect).length;
  const totalTimeSec = logs.reduce((acc, l) => acc + l.timeSpentSec, 0);
  const totalHints = logs.reduce((acc, l) => acc + l.hintsUsed, 0);

  const starCount = correctCount === totalQuestions ? 3 : correctCount >= totalQuestions / 2 ? 2 : 1;

  const handleDownloadCsv = () => {
    const headers = ['ลำดับ', 'เวลา', 'คำถาม/กิจกรรม', 'ผลลัพธ์', 'จำนวนครั้งที่พยายาม', 'เวลาที่ใช้(วินาที)', 'จำนวนHint', 'ระดับความยาก', 'หมายเหตุ'];
    const rows = logs.map(l => [
      l.questionNumber,
      `"${l.timestamp}"`,
      `"${l.questionTitle.replace(/"/g, '""')}"`,
      l.isCorrect ? 'ผ่าน' : 'ไม่ผ่าน',
      l.attempts,
      l.timeSpentSec,
      l.hintsUsed,
      `"${l.difficultyAtMoment}"`,
      `"${(l.notes || '').replace(/"/g, '""')}"`
    ]);

    rows.push([
      'สรุปผลรวม',
      '',
      `"ผ่าน ${correctCount}/${totalQuestions} ข้อ"`,
      `"ดาวที่ได้รับ: ${starCount}/3"`,
      '',
      totalTimeSec,
      totalHints,
      `"ประเภท: ${config.targetDisabilities.join(', ')}"`,
      '"บันทึกผลสำหรับแฟ้มสะสมงาน IEP"'
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `IEP_GameResult_${config.lesson.title.slice(0, 15)}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl border border-zinc-300 max-w-lg w-full p-5 shadow-xl relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-3.5 right-3.5 text-zinc-400 hover:text-black p-1 rounded"
          aria-label="ปิดหน้ารายงานผล"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Celebration Header */}
        <div className="text-center mb-4">
          <div className="flex items-center justify-center gap-1.5 mb-2">
            {[1, 2, 3].map(starNum => (
              <Star
                key={starNum}
                className={`w-8 h-8 ${
                  starNum <= starCount ? 'text-zinc-900 fill-zinc-900' : 'text-zinc-200'
                }`}
              />
            ))}
          </div>

          <h2 className="text-lg font-bold text-zinc-900 mb-0.5">
            ทำภารกิจสำเร็จแล้ว
          </h2>
          <p className="text-xs text-zinc-500">
            {config.lesson.title}
          </p>
        </div>

        {/* Mascot */}
        <div className="flex justify-center mb-4">
          <BearMascot expression="happy" size={60} speech="เก่งมากครับ! บันทึกผลไว้ในแฟ้ม IEP ได้เลยนะ" />
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-3 gap-2 mb-4 text-center">
          <div className="p-2.5 bg-zinc-50 border border-zinc-200 rounded-lg">
            <span className="text-[11px] text-zinc-600 block">ทำสำเร็จ</span>
            <span className="text-base font-bold text-zinc-900">
              {correctCount} / {totalQuestions}
            </span>
          </div>
          <div className="p-2.5 bg-zinc-50 border border-zinc-200 rounded-lg">
            <span className="text-[11px] text-zinc-600 block">เวลารวม</span>
            <span className="text-base font-bold text-zinc-900">{totalTimeSec}s</span>
          </div>
          <div className="p-2.5 bg-zinc-50 border border-zinc-200 rounded-lg">
            <span className="text-[11px] text-zinc-600 block">คำใบ้</span>
            <span className="text-base font-bold text-zinc-900">{totalHints} ครั้ง</span>
          </div>
        </div>

        {/* Log Table */}
        <div className="mb-4 border border-zinc-200 rounded-lg overflow-hidden text-xs">
          <div className="bg-zinc-100 px-3 py-1.5 border-b border-zinc-200 font-bold text-zinc-800">
            บันทึกผลการเล่น ({logs.length})
          </div>
          <div className="max-h-36 overflow-y-auto divide-y divide-zinc-100">
            {logs.map((log, idx) => (
              <div key={idx} className="p-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 truncate">
                  <span className="w-4 h-4 rounded bg-zinc-900 text-white font-bold text-[10px] flex items-center justify-center shrink-0">
                    {log.questionNumber}
                  </span>
                  <span className="font-medium text-zinc-900 truncate">
                    {log.questionTitle}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-zinc-500 shrink-0">
                  <span>{log.timeSpentSec}s</span>
                  <span className={log.isCorrect ? 'text-zinc-900 font-bold' : 'text-zinc-500'}>
                    {log.isCorrect ? 'ผ่าน' : 'ไม่ผ่าน'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-2">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="flex-1 py-2.5 px-4 bg-black hover:bg-zinc-800 text-white font-bold text-xs rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>ดาวน์โหลดผลการเล่น (CSV)</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="py-2.5 px-4 bg-zinc-100 hover:bg-zinc-200 text-zinc-900 font-bold text-xs rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>เล่นอีกครั้ง</span>
          </button>
        </div>
      </div>
    </div>
  );
};
