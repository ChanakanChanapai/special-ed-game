import React, { useState, useRef } from 'react';
import {
  FileText,
  CheckCircle2,
  Trash2,
  Plus,
  BookOpen,
  Info,
  Check,
  Zap,
  Ear,
  Eye,
  Brain,
  Flag,
  PenTool,
  Fish,
  Gamepad2,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { ContentItem, GameTemplateId, DisabilityCategoryId } from '../../types';

interface QuestionEditorViewProps {
  questions: ContentItem[];
  onQuestionsChange: (newQuestions: ContentItem[]) => void;
  templateId: GameTemplateId;
  selectedCategories: DisabilityCategoryId[];
  onViewLessonContent: () => void;
  onProceedToGame: () => void;
}

export const QuestionEditorView: React.FC<QuestionEditorViewProps> = ({
  questions,
  onQuestionsChange,
  templateId,
  selectedCategories,
  onViewLessonContent,
  onProceedToGame
}) => {
  // Template Rules & Info Definition
  const getTemplateRules = (id: GameTemplateId) => {
    switch (id) {
      case 'subway_runner':
        return {
          title: 'Speedy Lane: Right Way Runner',
          icon: Zap,
          categoryBadge: 'สมาธิสั้น/พฤติกรรม',
          rules: 'วิ่ง 3 ลู่ สลับเลนเข้าประตูคำตอบที่ถูกต้อง'
        };
      case 'card_matching':
        return {
          title: 'Memory Pair: แผ่นป้ายจับคู่',
          icon: Ear,
          categoryBadge: 'การได้ยิน',
          rules: 'เปิดแผ่นป้ายจับคู่คำศัพท์และความหมาย'
        };
      case 'wave_play_ar_world':
      case 'whack_a_mole':
        return {
          title: 'Wave & Play: AR World',
          icon: Eye,
          categoryBadge: 'การมองเห็น',
          rules: 'ยกมือซ้าย-ขวา หรือฟังเสียงนำทางเพื่อตอบ'
        };
      case 'categorize':
        return {
          title: 'Logic Match: จัดหมวดหมู่',
          icon: Brain,
          categoryBadge: 'สติปัญญา',
          rules: 'จัดหมวดหมู่คำศัพท์ลงใน 2 กล่องที่ถูกต้อง'
        };
      case 'race_finish':
        return {
          title: 'Step & Run: เข้าเส้นชัย',
          icon: Flag,
          categoryBadge: 'ร่างกาย/การเคลื่อนไหว',
          rules: 'ตอบคำถามเพื่อสะสมก้าวเข้าสู่เส้นชัย'
        };
      case 'fill_in_blank':
        return {
          title: 'Little Writer: เติมคำในช่องว่าง',
          icon: PenTool,
          categoryBadge: 'อ่านเขียน (LD)',
          rules: 'เลือกคำตอบเติมในช่องว่าง ___ ให้ถูกต้อง'
        };
      case 'fishing':
        return {
          title: 'Hook & Catch: ตกปลาแสนสนุก',
          icon: Fish,
          categoryBadge: 'ออทิสติก',
          rules: 'หย่อนเบ็ดตกปลาตัวที่มีคำตอบที่ถูกต้อง'
        };
      default:
        return {
          title: 'แบบทดสอบ',
          icon: Gamepad2,
          categoryBadge: 'ทั่วไป',
          rules: 'ตอบคำถามให้ถูกต้องเพื่อสะสมคะแนน'
        };
    }
  };

  const tplInfo = getTemplateRules(templateId);
  const IconComponent = tplInfo.icon;
  const isMemoryPair = templateId === 'card_matching';
  const [loadingTitleIdx, setLoadingTitleIdx] = useState<number | null>(null);
  const listContainerRef = useRef<HTMLDivElement>(null);

  // Helper to extract pair data for Memory Pair (card_matching)
  const getPairFromItem = (q: ContentItem) => {
    const rawLeft = (q as any).left ? ((q as any).left.text || (q as any).left.label || '') : '';
    const rawRight = (q as any).right ? ((q as any).right.text || (q as any).right.label || '') : '';
    if (rawLeft || rawRight) {
      return { left: rawLeft || q.title || '', right: rawRight || q.description || '' };
    }

    if (q.pairs && q.pairs.length > 0) {
      const p = q.pairs[0];
      const pLeft = p.left?.text || '';
      const pRight = p.right?.text || '';
      if (pLeft || pRight) {
        return { left: pLeft, right: pRight };
      }
    }

    // Fallback: extract from MCQ
    let left = (q.title || '').trim();
    left = left.replace(/(?:หมายถึงอะไร|คืออะไร|มีค่าเท่าใด|คือข้อใด|ได้แก่อะไร|คือ)\??$/g, '').trim();
    if (left.endsWith('?')) left = left.slice(0, -1).trim();

    let right = '';
    if (q.choices && q.choices.length > 0) {
      const correct = q.choices.find(c => c.id === q.correctChoiceId) || q.choices[0];
      right = correct?.text || '';
    } else {
      right = q.description || '';
    }

    return { left: left || q.title || '', right };
  };

  const handleUpdatePair = (qIdx: number, side: 'left' | 'right', value: string) => {
    const updated = [...questions];
    const q = updated[qIdx];
    const current = getPairFromItem(q);
    const newLeft = side === 'left' ? value : current.left;
    const newRight = side === 'right' ? value : current.right;

    updated[qIdx] = {
      ...q,
      title: newLeft,
      description: newRight,
      left: { text: newLeft },
      right: { text: newRight },
      pairs: [
        { pair_id: q.pairs?.[0]?.pair_id || `p-${qIdx + 1}`, left: { text: newLeft }, right: { text: newRight } }
      ],
      choices: [
        { id: '1', text: newRight, isCorrect: true }
      ],
      correctChoiceId: '1'
    };
    onQuestionsChange(updated);
  };

  // Question editing handlers
  const handleUpdateQuestionTitle = (qIdx: number, newTitle: string) => {
    const updated = [...questions];
    updated[qIdx] = { ...updated[qIdx], title: newTitle };
    onQuestionsChange(updated);
  };

  const handleAutoGenerateTitleFromChoices = async (qIdx: number) => {
    const q = questions[qIdx];
    if (!q.choices || q.choices.length === 0) return;

    setLoadingTitleIdx(qIdx);
    try {
      const res = await fetch('/api/generate-question-title', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          choices: q.choices,
          correctChoiceId: q.correctChoiceId,
          currentTitle: q.title
        })
      });
      if (res.ok) {
        const data = await res.json();
        const suggested = data.question || data.questionEng || data.questionThai;
        if (suggested) {
          handleUpdateQuestionTitle(qIdx, suggested);
          return;
        }
      }
      throw new Error('API request failed');
    } catch {
      // Local smart fallback heuristic
      const correctChoice = q.choices.find(c => c.id === q.correctChoiceId) || q.choices[0];
      const correctText = (correctChoice?.text || '').trim();
      const lower = correctText.toLowerCase();
      let smartTitle = 'ข้อใดถูกต้องที่สุด?';

      if (lower.includes('he, she, it') && (lower.includes('-s') || lower.includes('verb'))) {
        smartTitle = 'ใน Present Simple Tense เมื่อประธานเป็น He, She, It กริยาต้องเปลี่ยนรูปอย่างไร?';
      } else if (/[a-zA-Z]/.test(correctText) && !/[\u0E00-\u0E7F]/.test(correctText)) {
        smartTitle = `Which of the following is correct regarding: "${correctText.slice(0, 40)}"?`;
      } else if (correctText) {
        smartTitle = `ข้อใดกล่าวถึง "${correctText.slice(0, 30)}" ได้ถูกต้อง?`;
      }
      handleUpdateQuestionTitle(qIdx, smartTitle);
    } finally {
      setLoadingTitleIdx(null);
    }
  };

  const handleUpdateChoiceText = (qIdx: number, cIdx: number, newText: string) => {
    const updated = [...questions];
    const q = updated[qIdx];
    if (q.choices) {
      const nextChoices = [...q.choices];
      nextChoices[cIdx] = { ...nextChoices[cIdx], text: newText };
      updated[qIdx] = { ...q, choices: nextChoices };
      onQuestionsChange(updated);
    }
  };

  const handleSetCorrectChoice = (qIdx: number, choiceId: string) => {
    const updated = [...questions];
    updated[qIdx] = { ...updated[qIdx], correctChoiceId: choiceId };
    onQuestionsChange(updated);
  };

  const handleDeleteQuestion = (qIdx: number) => {
    if (questions.length <= 1) {
      alert('ต้องมีคำถามอย่างน้อย 1 ข้อ');
      return;
    }
    const updated = questions.filter((_, idx) => idx !== qIdx);
    onQuestionsChange(updated);
  };

  const handleAddQuestion = () => {
    let newItem: ContentItem;

    if (templateId === 'subway_runner') {
      newItem = {
        id: `q-${Date.now()}`,
        title: 'คำถามใหม่ (สำหรับวิ่ง 3 ลู่)',
        description: 'เลือกคำตอบที่ถูกต้องเพื่อสลับเลน',
        category: 'fact',
        mediaType: 'none',
        mediaPlaceholder: 'runner',
        choices: [
          { id: '1', text: 'ตัวเลือกลู่ที่ 1 (ถูกต้อง)' },
          { id: '2', text: 'ตัวเลือกลู่ที่ 2' },
          { id: '3', text: 'ตัวเลือกลู่ที่ 3' }
        ],
        correctChoiceId: '1'
      };
    } else if (templateId === 'card_matching') {
      const pairNum = questions.length + 1;
      newItem = {
        id: `pair-${Date.now()}`,
        title: `คำศัพท์ที่ ${pairNum}`,
        description: `ความหมายคู่ที่ ${pairNum}`,
        category: 'vocab',
        mediaType: 'none',
        mediaPlaceholder: 'card',
        left: { text: `คำศัพท์ที่ ${pairNum}` },
        right: { text: `ความหมายคู่ที่ ${pairNum}` },
        pairs: [
          { pair_id: `p-${Date.now()}`, left: { text: `คำศัพท์ที่ ${pairNum}` }, right: { text: `ความหมายคู่ที่ ${pairNum}` } }
        ],
        choices: [
          { id: '1', text: `ความหมายคู่ที่ ${pairNum}`, isCorrect: true }
        ],
        correctChoiceId: '1'
      };
    } else if (templateId === 'wave_play_ar_world' || templateId === 'whack_a_mole') {
      newItem = {
        id: `q-${Date.now()}`,
        title: 'คำถามตอบสองตัวเลือก Wave & Play',
        description: 'กดซ้ายสำหรับตัวเลือกที่ 1 หรือกดขวาสำหรับตัวเลือกที่ 2',
        category: 'fact',
        mediaType: 'none',
        mediaPlaceholder: 'mole',
        choices: [
          { id: 'left', text: 'ตัวเลือกซ้าย (ถูกต้อง)' },
          { id: 'right', text: 'ตัวเลือกขวา' }
        ],
        correctChoiceId: 'left'
      };
    } else if (templateId === 'fill_in_blank') {
      newItem = {
        id: `q-${Date.now()}`,
        title: 'ประโยคที่มีคำว่า ___ ในข้อความ',
        description: 'เติมคำในช่องว่าง',
        missingLetterWord: 'คำตอบที่ถูกต้อง',
        category: 'vocab',
        mediaType: 'none',
        mediaPlaceholder: 'blank',
        choices: [
          { id: '1', text: 'คำตอบที่ถูกต้อง' },
          { id: '2', text: 'ตัวเลือกหลอก 1' },
          { id: '3', text: 'ตัวเลือกหลอก 2' }
        ],
        correctChoiceId: '1'
      };
    } else {
      newItem = {
        id: `q-${Date.now()}`,
        title: 'ข้อคำถามใหม่',
        description: 'เลือกคำตอบที่ถูกต้อง',
        category: 'fact',
        mediaType: 'none',
        mediaPlaceholder: 'question',
        choices: [
          { id: '1', text: 'ตัวเลือกที่ 1 (ถูกต้อง)' },
          { id: '2', text: 'ตัวเลือกที่ 2' },
          { id: '3', text: 'ตัวเลือกที่ 3' }
        ],
        correctChoiceId: '1'
      };
    }

    // วางข้อใหม่ไว้เป็นข้อแรก (ข้อที่ 1) เสมอ เพื่อให้ผู้ใช้เห็นช่องกรอกคำถามทันที
    onQuestionsChange([newItem, ...questions]);
    setTimeout(() => {
      if (listContainerRef.current) {
        listContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 40);
  };

  return (
    <div className="flex flex-col h-full bg-[#EBD9B2]/50 backdrop-blur-[2px] rounded-xl border border-[#7A2E1D]/35 overflow-hidden shadow-[0_1.5px_3px_rgba(94,66,37,0.12)]">
      {/* Header Bar */}
      <div className="p-3 sm:p-3.5 bg-[#DFCA9E]/80 border-b border-[#7A2E1D]/30">
        <div className="flex items-center justify-between gap-3 mb-2 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-[#8C2418] text-[#FFF7E8] border border-[#5A140B] shadow-xs">
              <IconComponent className="w-4 h-4" />
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-extrabold text-[#FFF7E8] uppercase bg-[#8C2418] border border-[#5A140B] px-2 py-0.5 rounded-full">
                  คำถาม
                </span>
                <span className="text-[11px] font-bold text-[#38250C] bg-[#FFFDF9]/90 border border-[#7A2E1D]/25 px-2 py-0.5 rounded-md">
                  {tplInfo.categoryBadge}
                </span>
              </div>
              <h2 className="text-sm sm:text-base font-extrabold text-[#38250C] line-clamp-1 mt-0.5">
                {tplInfo.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onViewLessonContent}
              className="px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-[#FFFDF9] hover:bg-[#F3E7CE] text-[#38250C] border border-[#7A2E1D]/30 transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#8C2418]" />
              <span>ดูเนื้อหา</span>
            </button>
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-extrabold bg-[#DCA446] text-[#2C1A06] border border-[#7A2E1D]/35 shadow-xs">
              <Check className="w-3 h-3" />
              <span>{questions.length} {isMemoryPair ? 'คู่' : 'ข้อ'}</span>
            </span>
          </div>
        </div>

        {/* Template Rules Banner (1-line) */}
        <div className="mt-2 p-2 bg-[#FFFDF9]/85 rounded-lg border border-[#7A2E1D]/25 text-xs text-[#5C3D1E] flex items-center gap-2 shadow-2xs">
          <Info className="w-3.5 h-3.5 text-[#8C2418] shrink-0" />
          <span className="text-[#5C3D1E] truncate font-medium">{tplInfo.rules}</span>
        </div>
      </div>

      {/* Questions List & Inline Editor */}
      <div ref={listContainerRef} className="flex-1 p-3 sm:p-3.5 overflow-y-auto space-y-3 max-h-[calc(100vh-16rem)] scrollbar-thin bg-transparent">
        <div className="flex items-center justify-between text-xs px-1">
          <span className="font-extrabold text-[#38250C]">
            {isMemoryPair ? 'รายการคู่แผ่นป้ายจับคู่ (Memory Pairs)' : 'รายการคำถาม'}
          </span>
          <button
            type="button"
            onClick={handleAddQuestion}
            className="px-3 py-1.5 bg-gradient-to-r from-[#DCA446] to-[#C9933B] hover:from-[#E5BA5A] hover:to-[#DCA446] text-[#2C1A06] text-xs font-extrabold rounded-xl border-2 border-[#5E4225] flex items-center gap-1 cursor-pointer transition-colors shadow-[0_1.5px_0_#5E4225]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isMemoryPair ? 'เพิ่มคู่แผ่นป้าย' : 'เพิ่มคำถาม'}</span>
          </button>
        </div>

        {isMemoryPair ? (
          // DEDICATED MEMORY PAIR EDITOR (แผ่นป้าย A ↔ แผ่นป้าย B)
          <div className="space-y-3.5">
            {questions.map((q, qIdx) => {
              const pair = getPairFromItem(q);
              const emojis = ['⭐', '💡', '🎯', '📦', '🧩', '🚀', '🔥', '🏆', '💎', '✨', '🐾', '🎈', '🍎', '🌻'];
              const pairEmoji = (q as any).emoji || emojis[qIdx % emojis.length];

              return (
                <div
                  key={q.id || qIdx}
                  className="p-3.5 rounded-xl border-2 border-[#8A6A45] bg-[#FFFDF7] hover:border-[#5E4225] transition-all shadow-[0_1.5px_0_#8A6A45] space-y-3"
                >
                  {/* Pair Card Top Bar */}
                  <div className="flex items-center justify-between gap-2 border-b border-[#8A6A45]/30 pb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#DCA446] to-[#A07026] text-[#2C1A06] border border-[#5E4225] text-xs font-extrabold flex items-center justify-center shrink-0">
                        {qIdx + 1}
                      </span>
                      <span className="text-base select-none">{pairEmoji}</span>
                      <span className="text-xs font-extrabold text-[#38250C]">
                        คู่แผ่นป้ายที่ {qIdx + 1}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteQuestion(qIdx)}
                      className="p-1.5 rounded-lg text-[#8A6A45] hover:text-red-700 hover:bg-red-100 transition-colors cursor-pointer flex items-center gap-1 text-xs font-bold"
                      title="ลบคู่นี้"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">ลบคู่นี้</span>
                    </button>
                  </div>

                  {/* 2-Column Side-by-Side Cards: [ แผ่นป้าย A ] ↔ [ แผ่นป้าย B ] */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                    {/* Card A (Left) */}
                    <div className="md:col-span-5 bg-[#F3E7CE] border border-[#8A6A45] rounded-xl p-3 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-extrabold text-[#38250C] flex items-center gap-1.5">
                          <span>🎴</span>
                          <span>แผ่นป้าย A (คำศัพท์ / สัญลักษณ์)</span>
                        </span>
                        <span className="text-[10px] font-bold text-[#5E4225] bg-[#EBD9B2] px-2 py-0.5 rounded-md border border-[#8A6A45]">
                          การ์ดใบที่ 1
                        </span>
                      </div>
                      <input
                        type="text"
                        value={pair.left}
                        onChange={e => handleUpdatePair(qIdx, 'left', e.target.value)}
                        placeholder="เช่น มวล, ดวงอาทิตย์, Cat"
                        className="w-full font-bold text-sm text-[#38250C] bg-[#FFFDF7] border border-[#8A6A45] rounded-lg px-3 py-2 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#DCA446]/40 shadow-xs"
                      />
                    </div>

                    {/* Middle Match Connector */}
                    <div className="md:col-span-2 flex flex-col items-center justify-center py-1">
                      <span className="w-8 h-8 rounded-full bg-[#EBD9B2] border border-[#5E4225] flex items-center justify-center text-[#38250C] font-extrabold text-xs shadow-xs">
                        ↔
                      </span>
                      <span className="text-[10px] font-extrabold text-[#5E4225] mt-1 uppercase tracking-wider">
                        คู่กัน
                      </span>
                    </div>

                    {/* Card B (Right) */}
                    <div className="md:col-span-5 bg-[#EBD9B2] border border-[#8A6A45] rounded-xl p-3 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-extrabold text-[#38250C] flex items-center gap-1.5">
                          <span>🎴</span>
                          <span>แผ่นป้าย B (ความหมาย / คำคู่กัน)</span>
                        </span>
                        <span className="text-[10px] font-bold text-[#5E4225] bg-[#FFFDF7] px-2 py-0.5 rounded-md border border-[#8A6A45]">
                          การ์ดใบที่ 2
                        </span>
                      </div>
                      <input
                        type="text"
                        value={pair.right}
                        onChange={e => handleUpdatePair(qIdx, 'right', e.target.value)}
                        placeholder="เช่น ปริมาณเนื้อสารทั้งหมดในวัตถุ, แมว"
                        className="w-full font-bold text-sm text-[#38250C] bg-[#FFFDF7] border border-[#8A6A45] rounded-lg px-3 py-2 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#DCA446]/40 shadow-xs"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
        questions.map((q, qIdx) => (
          <div
            key={q.id || qIdx}
            className="p-3.5 rounded-xl border-2 border-[#8A6A45] bg-[#FFFDF7] hover:border-[#5E4225] transition-all shadow-[0_1.5px_0_#8A6A45] space-y-3"
          >
            {/* Question Card Top */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-1">
                <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#DCA446] to-[#A07026] text-[#2C1A06] border border-[#5E4225] text-xs font-extrabold flex items-center justify-center shrink-0">
                  {qIdx + 1}
                </span>
                <input
                  type="text"
                  value={q.title}
                  onChange={e => handleUpdateQuestionTitle(qIdx, e.target.value)}
                  placeholder="พิมพ์ข้อความคำถาม..."
                  className="flex-1 font-bold text-sm text-[#38250C] bg-[#FBF6E9] border border-[#8A6A45] rounded-lg px-2.5 py-1.5 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#DCA446]/40"
                />

                {q.choices && q.choices.length > 0 && (
                  <button
                    type="button"
                    onClick={() => handleAutoGenerateTitleFromChoices(qIdx)}
                    disabled={loadingTitleIdx === qIdx}
                    className="px-2.5 py-1.5 rounded-lg bg-[#EBD9B2] hover:bg-[#E4CF9F] border border-[#8A6A45] text-[#38250C] text-xs font-extrabold transition flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
                    title="ให้ AI ช่วยตั้งคำถามให้เข้ากับตัวเลือกและเฉลยของข้อนี้"
                  >
                    {loadingTitleIdx === qIdx ? (
                      <RefreshCw className="w-3.5 h-3.5 text-[#5E4225] animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 text-[#DCA446]" />
                    )}
                    <span className="hidden sm:inline">เจนคำถามให้เข้ากับตัวเลือก</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleDeleteQuestion(qIdx)}
                className="p-1.5 rounded-lg text-[#8A6A45] hover:text-red-700 hover:bg-red-100 transition-colors cursor-pointer"
                title="ลบคำถามข้อนี้"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {/* Choices Grid (for MCQ, Subway Runner, Audio Mole, etc.) */}
            {q.choices && q.choices.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <span className="text-[11px] font-bold text-[#5E4225]">
                  ตัวเลือกคำตอบ (คลิกที่ปุ่มวงกลม เพื่อเลือกคำตอบที่ถูกต้อง):
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.choices.map((choice, cIdx) => {
                    const isCorrect = choice.id === q.correctChoiceId;

                    return (
                      <div
                        key={choice.id || cIdx}
                        className={`p-2 rounded-xl border-2 flex items-center justify-between gap-2 transition-all ${
                          isCorrect
                            ? 'bg-[#EBD9B2] border-[#5E4225] ring-1 ring-[#DCA446]'
                            : 'bg-white border-[#8A6A45]'
                        }`}
                      >
                        <div className="flex items-center gap-2 flex-1">
                          <button
                            type="button"
                            onClick={() => handleSetCorrectChoice(qIdx, choice.id)}
                            className={`w-6 h-6 rounded-full text-xs font-extrabold flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                              isCorrect
                                ? 'bg-gradient-to-br from-[#DCA446] to-[#A07026] text-[#2C1A06] border border-[#5E4225] shadow-xs'
                                : 'bg-[#EBD9B2] text-[#5E4225] hover:bg-[#DFCA9E] border border-[#8A6A45]'
                            }`}
                            title={isCorrect ? 'คำตอบที่ถูกต้อง' : 'คลิกเพื่อตั้งเป็นคำตอบที่ถูกต้อง'}
                          >
                            {isCorrect ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : cIdx + 1}
                          </button>
                          <input
                            type="text"
                            value={choice.text}
                            onChange={e => handleUpdateChoiceText(qIdx, cIdx, e.target.value)}
                            className="flex-1 text-xs font-bold text-[#38250C] bg-transparent border-0 focus:outline-none focus:ring-0"
                            placeholder={`ตัวเลือกที่ ${cIdx + 1}`}
                          />
                        </div>

                        {isCorrect && (
                          <span className="text-[10px] font-extrabold text-[#2C1A06] bg-[#DCA446] border border-[#5E4225] px-1.5 py-0.5 rounded shrink-0">
                            เฉลยถูก
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Pairs preview if matching game */}
            {q.pairs && q.pairs.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <span className="text-[11px] font-bold text-[#5E4225]">
                  คู่คำศัพท์และภาพ/ความหมาย (Memory Pairs):
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.pairs.map((p, pIdx) => (
                    <div key={p.pair_id || pIdx} className="p-2 rounded-lg bg-[#FBF6E9] border border-[#8A6A45] flex items-center justify-between gap-2 text-xs">
                      <input
                        type="text"
                        value={p.left?.text || ''}
                        onChange={e => {
                          const updated = [...questions];
                          const newPairs = [...(updated[qIdx].pairs || [])];
                          newPairs[pIdx] = { ...newPairs[pIdx], left: { text: e.target.value } };
                          updated[qIdx] = { ...updated[qIdx], pairs: newPairs };
                          onQuestionsChange(updated);
                        }}
                        className="flex-1 font-bold text-[#38250C] bg-white border border-[#8A6A45] rounded px-2 py-1 focus:outline-none"
                        placeholder="คำศัพท์ / ข้อความซ้าย"
                      />
                      <span className="text-[#5E4225] font-extrabold">↔</span>
                      <input
                        type="text"
                        value={p.right?.text || ''}
                        onChange={e => {
                          const updated = [...questions];
                          const newPairs = [...(updated[qIdx].pairs || [])];
                          newPairs[pIdx] = { ...newPairs[pIdx], right: { text: e.target.value } };
                          updated[qIdx] = { ...updated[qIdx], pairs: newPairs };
                          onQuestionsChange(updated);
                        }}
                        className="flex-1 font-bold text-[#38250C] bg-white border border-[#8A6A45] rounded px-2 py-1 focus:outline-none"
                        placeholder="ความหมาย / ภาพขวา"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Missing word if fill in blank */}
            {q.missingLetterWord !== undefined && (
              <div className="pt-1 flex items-center gap-2 text-xs">
                <span className="font-extrabold text-[#38250C]">คำศัพท์ที่ต้องเติม:</span>
                <input
                  type="text"
                  value={q.missingLetterWord}
                  onChange={e => {
                    const updated = [...questions];
                    updated[qIdx] = { ...updated[qIdx], missingLetterWord: e.target.value };
                    onQuestionsChange(updated);
                  }}
                  className="font-bold text-[#38250C] bg-white border border-[#8A6A45] rounded-lg px-2 py-1 focus:outline-none"
                  placeholder="คำที่ถูกต้อง..."
                />
              </div>
            )}
          </div>
        ))
      )}
      </div>

      {/* Bottom Sticky Action Banner */}
      <div className="p-3 sm:p-4 bg-[#EBD9B2] border-t-2 border-[#5E4225] flex items-center justify-between text-xs text-[#38250C]">
        <div className="flex items-center gap-2">
          <span className="font-extrabold text-[#38250C]">👈 ขั้นตอนถัดไป:</span>
          <span>ตรวจสอบหรือแก้ไขคำถามเรียบร้อยแล้ว กด <b>"สร้างเกม"</b> ที่แถบด้านซ้าย เพื่อเริ่มทดลองเล่น</span>
        </div>
        <button
          type="button"
          onClick={onProceedToGame}
          className="px-4 py-2 bg-gradient-to-r from-[#DCA446] to-[#C9933B] hover:from-[#E5BA5A] hover:to-[#DCA446] text-[#2C1A06] text-xs font-extrabold rounded-xl border-2 border-[#5E4225] flex items-center gap-1.5 cursor-pointer shadow-[0_2px_0_#5E4225] shrink-0 active:translate-y-0.5 transition-all"
        >
          <Gamepad2 className="w-4 h-4" />
          <span>สร้างเกมและทดลองเล่น</span>
        </button>
      </div>
    </div>
  );
};
