import React from 'react';
import { X, BookOpen, Layers, Download, FileSpreadsheet, Shield } from 'lucide-react';

interface TeacherHelpModalProps {
  onClose: () => void;
}

export const TeacherHelpModal: React.FC<TeacherHelpModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-xl w-full p-5 shadow-xl relative max-h-[90vh] overflow-y-auto border border-zinc-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-black p-1 rounded"
          aria-label="ปิดคู่มือ"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-8 h-8 rounded-lg bg-zinc-900 text-white flex items-center justify-center">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-zinc-900">
              คู่มือสำหรับอาจารย์
            </h2>
            <p className="text-xs text-zinc-500">
              การสร้างเกมและการนำผลไปใช้กับแผน IEP
            </p>
          </div>
        </div>

        <div className="space-y-3 text-xs text-zinc-700 leading-relaxed">
          {/* Section 1 */}
          <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-200">
            <h3 className="font-bold text-zinc-900 flex items-center gap-1.5 mb-1 text-xs">
              <Layers className="w-3.5 h-3.5 text-zinc-800" />
              1. ระบบเปิดฟีเจอร์การเข้าถึงอัตโนมัติ
            </h3>
            <p className="text-zinc-600">
              เมื่อเลือกประเภทผู้เรียน ระบบจะรวมฟีเจอร์ที่จำเป็น (TTS, คอนทราสต์สูง, โหมดลดสิ่งเร้า, สวิตช์เดี่ยว) ให้อัตโนมัติ และอาจารย์สามารถปรับแต่งเพิ่มเติมได้
            </p>
          </div>

          {/* Section 2 */}
          <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-200">
            <h3 className="font-bold text-zinc-900 flex items-center gap-1.5 mb-1 text-xs">
              <Download className="w-3.5 h-3.5 text-zinc-800" />
              2. การเล่นออฟไลน์ (Export HTML)
            </h3>
            <p className="text-zinc-600">
              กด "Export HTML" เพื่อบันทึกเป็นไฟล์เดี่ยว เปิดเล่นได้ทันทีโดยไม่ต้องเชื่อมต่ออินเทอร์เน็ต
            </p>
          </div>

          {/* Section 3 */}
          <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-200">
            <h3 className="font-bold text-zinc-900 flex items-center gap-1.5 mb-1 text-xs">
              <FileSpreadsheet className="w-3.5 h-3.5 text-zinc-800" />
              3. บันทึกสถิติ IEP (CSV)
            </h3>
            <p className="text-zinc-600">
              ระบบบันทึกเวลา, จำนวนครั้งที่ตอบ, และ Hint ในหน่วยความจำ ดาวน์โหลดเป็นไฟล์ CSV เพื่อแนบในแฟ้ม IEP ได้ทันที
            </p>
          </div>

          {/* Section 4 */}
          <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-200">
            <h3 className="font-bold text-zinc-900 flex items-center gap-1.5 mb-1 text-xs">
              <Shield className="w-3.5 h-3.5 text-zinc-800" />
              4. จิตวิทยาเชิงบวก
            </h3>
            <p className="text-zinc-600">
              ไม่มีการลงโทษหรือเสียงรบกวนเมื่อตอบผิด ตัวละครจะให้กำลังใจและแนะนำให้ลองใหม่ได้เสมอ
            </p>
          </div>
        </div>

        <div className="mt-4 text-right">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-black hover:bg-zinc-800 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
};
