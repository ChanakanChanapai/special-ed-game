import React, { useState, useEffect, useRef } from 'react';
import {
  Gamepad2,
  Search,
  Play,
  X,
  RotateCcw,
  Zap,
  Fish,
  Eye,
  Brain,
  Flag,
  Ear,
  BookOpen,
  ArrowLeft,
  Maximize2,
  Download,
  Check,
  Sparkles,
  Rocket,
  Skull,
  Layers,
  Store,
  Volume2
} from 'lucide-react';
import { GameTemplateId, DisabilityCategoryId, ContentItem } from '../../types';
import { downloadHtmlFile } from '../../utils/exportHtml';
import { 
  analyzeContentTheme, 
  resolveAccessibilityUISpec, 
  applyThemeGuardrails, 
  generateThemeCss 
} from '../../../shared/themeAdapter.ts';

export interface ShowcaseTemplateItem {
  id: GameTemplateId;
  name: string;
  englishTitle: string;
  categoryKey?: DisabilityCategoryId | 'general';
  categoryLabel: string;
  targetDisability: string;
  description: string;
  filename: string;
  tags: string[];
  icon: React.ComponentType<{ className?: string }>;
  orderNumber: number;
  previewImage: string;
}

export const SHOWCASE_TEMPLATES: ShowcaseTemplateItem[] = [
  {
    id: 'subway_runner',
    name: 'เกมวิ่ง 3 ลู่เลือกคำตอบ',
    englishTitle: 'Speedy Lane',
    categoryKey: 'behavioral',
    categoryLabel: 'สมาธิสั้น/พฤติกรรม',
    targetDisability: 'ความบกพร่องทางพฤติกรรมหรือสมาธิสั้น',
    description: 'วิ่ง 3 ลู่ สไตล์ Runner สลับเลนเข้าประตูคำตอบที่ถูกต้องเพื่อวิ่งต่อ ฝึกสมาธิและการตอบสนองอย่างรอบคอบ',
    filename: 'subway-correct-lane.html',
    tags: ['Visual Focus', 'ลูกศร / สัมผัส', 'รอบเล่นสั้น'],
    icon: Zap,
    orderNumber: 1,
    previewImage: '/images/templates/subway_runner.png'
  },
  {
    id: 'fishing',
    name: 'เกมตกปลาเลือกคำตอบ',
    englishTitle: 'Hook & Catch',
    categoryKey: 'autism',
    categoryLabel: 'ออทิสติก',
    targetDisability: 'ออทิสติก',
    description: 'หย่อนเบ็ดตกปลาตัวที่มีคำตอบถูกต้อง บรรยากาศสงบ ผ่อนคลาย ลดสิ่งเร้า และฝึกการคิดตรรกะแบบมีขั้นตอน',
    filename: 'fishing-correct-answer.html',
    tags: ['โทนสีสงบสบายตา', 'ขั้นตอนชัดเจน', 'ลดสิ่งเร้า'],
    icon: Fish,
    orderNumber: 2,
    previewImage: '/images/templates/fishing.png'
  },
  {
    id: 'card_matching',
    name: 'เกมจับคู่แผ่นป้าย',
    englishTitle: 'Memory Pair',
    categoryKey: 'hearing',
    categoryLabel: 'ด้านการได้ยิน',
    targetDisability: 'ความบกพร่องทางการได้ยิน',
    description: 'พลิกแผ่นป้ายจับคู่ภาพกับข้อความที่สัมพันธ์กัน สื่อสารด้วยภาพ 100% (Visual-First) เล่นและเข้าใจได้โดยไม่ต้องพึ่งพาเสียง',
    filename: 'memory-card-matching.html',
    tags: ['สื่อสารด้วยภาพ 100%', 'มีคำบรรยาย Captions', 'แอนิเมชันนำสายตา'],
    icon: Ear,
    orderNumber: 3,
    previewImage: '/images/templates/card_matching.png'
  },
  {
    id: 'fill_in_blank',
    name: 'เกมเติมคำในช่องว่าง',
    englishTitle: 'Little Writer',
    categoryKey: 'ld',
    categoryLabel: 'อ่านเขียน (LD)',
    targetDisability: 'ความบกพร่องทางการเรียนรู้ (LD)',
    description: 'เลือกคำศัพท์หรือตัวอักษรมาเติมในช่องว่างให้สมบูรณ์ ตัวหนังสือขนาดใหญ่ ฟอนต์อ่านง่าย ระยะบรรทัดกว้าง พร้อมภาพคำใบ้',
    filename: 'fill-blank.html',
    tags: ['ฟอนต์อ่านง่าย', 'กรอบช่วยเล็ง', 'เสียงคู่ข้อความ'],
    icon: BookOpen,
    orderNumber: 4,
    previewImage: '/images/templates/fill_in_blank.png'
  },
  {
    id: 'wave_play_ar_world',
    name: 'Wave & Play: AR World',
    englishTitle: 'Wave & Play: AR World',
    categoryKey: 'visual',
    categoryLabel: 'ด้านการมองเห็น',
    targetDisability: 'ความบกพร่องทางการมองเห็น',
    description: 'เกมตอบคำถามโบกมือและฟังเสียงนำทาง 2 ตัวเลือก ตอบด้วยการกดซ้าย/ขวาหรือโบกมือ พร้อมคอนทราสต์สูงพิเศษ',
    filename: 'wave_play_ar_world.html',
    tags: ['เสียงนำทาง TTS', '2 ตัวเลือก ซ้าย/ขวา', 'คอนทราสต์สูง'],
    icon: Eye,
    orderNumber: 5,
    previewImage: '/images/templates/wave_play_ar_world.png'
  },
  {
    id: 'categorize',
    name: 'เกมจัดหมวดหมู่สิ่งของ',
    englishTitle: 'Logic Match',
    categoryKey: 'intellectual',
    categoryLabel: 'ด้านสติปัญญา',
    targetDisability: 'ความบกพร่องทางสติปัญญา',
    description: 'จำแนกสิ่งของลงในกล่องหมวดหมู่ที่ถูกต้อง ฝึกการจัดกลุ่มสิ่งของในชีวิตประจำวัน เช่น ผลไม้ เครื่องเขียน เสื้อผ้า',
    filename: 'categorize.html',
    tags: ['กติกาเรียบง่าย', 'ไอคอนภาพขนาดใหญ่', 'เริ่มที่ 2 ตัวเลือก'],
    icon: Brain,
    orderNumber: 6,
    previewImage: '/images/templates/categorize.png'
  },
  {
    id: 'race_finish',
    name: 'เกมตอบคำถามเข้าเส้นชัย',
    englishTitle: 'Step & Run Finish Line',
    categoryKey: 'physical',
    categoryLabel: 'ด้านร่างกาย/เคลื่อนไหว',
    targetDisability: 'ความบกพร่องทางร่างกาย',
    description: 'ตอบคำถามเพื่อขับเคลื่อนตัวละครเข้าสู่เส้นชัย ปุ่มใหญ่พิเศษ รองรับการควบคุมด้วยสวิตช์เดี่ยว (Single Switch)',
    filename: 'finish-line-race.html',
    tags: ['ปุ่มกดใหญ่พิเศษ', 'รองรับสวิตช์เดี่ยว', 'แตะแทนลาก'],
    icon: Flag,
    orderNumber: 7,
    previewImage: '/images/templates/race_finish.png'
  },
  {
    id: 'answer_meteor',
    name: 'เกมยิงจรวดอุกกาบาตคำตอบ',
    englishTitle: 'Galaxy Blaster',
    categoryKey: 'general',
    categoryLabel: 'เกมทั่วไป',
    targetDisability: 'เกมเสริมทักษะทั่วไป (ยังไม่ระบุกลุ่มเฉพาะ)',
    description: 'ควบคุมยานอวกาศ ยิงจรวดใส่ข้อที่ถูกต้องเพื่อเก็บสะสมดาว ไม่จับเวลา สามารถลองตอบใหม่ได้ตลอดเวลา',
    filename: 'answer-meteor.html',
    tags: ['ยิงจรวด', 'อวกาศ', 'ไม่จำกัดเวลา', 'สะสมดาว'],
    icon: Rocket,
    orderNumber: 8,
    previewImage: '/images/templates/answer_meteor.png'
  },
  {
    id: 'bear_cashier',
    name: 'ร้านหมีน้อยทอนเงิน',
    englishTitle: 'Cozy Cashier',
    categoryKey: 'general',
    categoryLabel: 'เกมทั่วไป',
    targetDisability: 'เกมฝึกคิดเลขและทอนเงิน (ยังไม่ระบุกลุ่มเฉพาะ)',
    description: 'เกมฝึกทอนเงินไทยในร้านคาเฟ่หมีน้อยแสนอบอุ่น ฝึกคิดเงิน นับเงินเหรียญและธนบัตรไทยอย่างเป็นระบบ พร้อมตัวช่วยบอกทอนเงินและการนับขึ้น',
    filename: 'bear-cashier.html',
    tags: ['ทอนเงิน', 'คาเฟ่หมีน้อย', 'เหรียญและธนบัตร', 'คิดเลข'],
    icon: Store,
    orderNumber: 9,
    previewImage: '/images/templates/bear_cashier.png'
  },
  {
    id: 'quiz_jenga_3d',
    name: 'ไม้จังก้าตอบคำถาม 3 มิติ',
    englishTitle: 'Quiz Jenga',
    categoryKey: 'general',
    categoryLabel: 'เกมทั่วไป',
    targetDisability: 'เกมฝึกสมาธิและการทรงตัว 3 มิติ (ยังไม่ระบุกลุ่มเฉพาะ)',
    description: 'เกมดึงบล็อกไม้จังก้า 3 มิติพร้อมฟิสิกส์เสมือนจริง ตอบคำถามให้ถูกต้องเพื่อดึงไม้โดยไม่ให้หอคอยถล่ม',
    filename: 'quiz-jenga-3d.html',
    tags: ['3D Physics', 'ไม้จังก้า', 'ฝึกสมาธิ', 'ตอบคำถาม'],
    icon: Layers,
    orderNumber: 10,
    previewImage: '/images/templates/quiz_jenga_3d.png'
  },
  {
    id: 'escape_the_school',
    name: 'หนีตายโรงเรียนซอมบี้',
    englishTitle: 'Zombie Escape',
    categoryKey: 'general',
    categoryLabel: 'เกมทั่วไป',
    targetDisability: 'เกมผจญภัยเอาชีวิตรอด (ยังไม่ระบุกลุ่มเฉพาะ)',
    description: 'เกมผจญภัยเอาชีวิตรอดแนว Pixel Art สำรวจห้องเรียน 6 วิชา ไขปริศนาและโจทย์คำถามเพื่อหากุญแจหนีออกจากโรงเรียนซอมบี้',
    filename: 'escape-the-school.html',
    tags: ['Pixel Art', 'ผจญภัยเอาชีวิตรอด', '6 วิชา ม.ต้น', 'ไขปริศนา'],
    icon: Skull,
    orderNumber: 11,
    previewImage: '/images/templates/escape_the_school.png'
  },
  {
    id: 'midnight_hangman',
    name: 'เกมทายคำศัพท์ Midnight Hangman',
    englishTitle: 'Midnight Hangman',
    categoryKey: 'general',
    categoryLabel: 'เกมทั่วไป',
    targetDisability: 'เกมฝึกคำศัพท์ภาษาอังกฤษ (ยังไม่ระบุกลุ่มเฉพาะ)',
    description: 'เกมทายคำศัพท์ภาษาอังกฤษพร้อมคำใบ้ทีละขั้น เสียงอ่านออกเสียง และภาพประกอบนิทานแสนอบอุ่น',
    filename: 'midnight-hangman.html',
    tags: ['คำศัพท์อังกฤษ', 'ทายตัวอักษร', 'เสียงอ่าน', 'คำใบ้'],
    icon: BookOpen,
    orderNumber: 12,
    previewImage: '/images/templates/midnight_hangman.png'
  },
  {
    id: 'community_shop',
    name: 'ร้านน้อยในชุมชน — เกมรับออเดอร์แสนอบอุ่น',
    englishTitle: 'Little Town Shop: Pick the Order',
    categoryKey: 'general',
    categoryLabel: 'เกมทั่วไป',
    targetDisability: 'ทักษะการสื่อความหมาย และการใช้แหล่งบริการชุมชน',
    description: 'รับบทพนักงานร้านน้อยในชุมชน ฟังและอ่านออเดอร์จากลูกค้า แล้วหยิบสินค้าจากชั้นวางให้ครบถ้วนแบบไม่จับเวลา',
    filename: 'community-shop.html',
    tags: ['รับออเดอร์', 'สื่อความหมาย', 'แหล่งบริการชุมชน', 'ไม่จับเวลา'],
    icon: BookOpen,
    orderNumber: 13,
    previewImage: '/images/templates/community_shop.png'
  }
];

export function getTemplateFilename(templateId: GameTemplateId): string {
  const item = SHOWCASE_TEMPLATES.find(t => t.id === templateId);
  return item ? item.filename : 'categorize.html';
}

const CATEGORY_TABS: Array<{ key: string; label: string }> = [
  { key: 'all', label: 'ทั้งหมด (10 รูปแบบ)' },
  { key: 'behavioral', label: 'สมาธิสั้น/พฤติกรรม' },
  { key: 'autism', label: 'ออทิสติก' },
  { key: 'visual', label: 'ด้านการมองเห็น' },
  { key: 'intellectual', label: 'ด้านสติปัญญา' },
  { key: 'physical', label: 'ด้านร่างกาย/เคลื่อนไหว' },
  { key: 'hearing', label: 'ด้านการได้ยิน' },
  { key: 'ld', label: 'อ่านเขียน (LD)' },
];

interface TemplateShowcaseProps {
  selectedTemplateId?: GameTemplateId | null;
  compact?: boolean;
  questions?: ContentItem[];
  lessonTitle?: string;
  onNavigateToBuilder?: (templateId?: GameTemplateId) => void;
}

export const TemplateShowcase: React.FC<TemplateShowcaseProps> = ({
  selectedTemplateId,
  compact = false,
  questions = [],
  lessonTitle = 'ตัวอย่างบทเรียน',
  onNavigateToBuilder
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activePreviewGame, setActivePreviewGame] = useState<ShowcaseTemplateItem | null>(null);
  const [previewHtml, setPreviewHtml] = useState<string>('');
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportSuccess, setExportSuccess] = useState<boolean>(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const handleShareShowcaseHtml = async () => {
    if (!previewHtml || !activePreviewGame) return;
    setIsExporting(true);
    try {
      const safeName = `${activePreviewGame.name.replace(/[/\\?%*:|"<>]/g, '_')}_preview.html`;
      downloadHtmlFile(previewHtml, safeName);
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 2500);
    } catch (err) {
      console.error('Failed to export showcase game HTML:', err);
    } finally {
      setIsExporting(false);
    }
  };

  // Pre-inject custom questions into showcase template when active
  useEffect(() => {
    if (!activePreviewGame) {
      setPreviewHtml('');
      return;
    }

    let isCancelled = false;
    fetch(`/template/${encodeURIComponent(activePreviewGame.filename)}?t=${Date.now()}`)
      .then(res => {
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return res.text();
      })
      .then(rawHtml => {
        if (isCancelled) return;

        let finalHtml = rawHtml;

        // If custom questions are provided, inject them
        if (questions && questions.length > 0) {
          const serializedQuestions = JSON.stringify(questions).replace(/<\/script>/gi, '<\\/script>');
          const serializedGameData = JSON.stringify({
            title: lessonTitle,
            template: activePreviewGame.id,
            questions: questions
          }).replace(/<\/script>/gi, '<\\/script>');

          const contentTheme = analyzeContentTheme({
            title: lessonTitle || '',
            summary: '',
            keywords: []
          });
          const uiSpec = resolveAccessibilityUISpec(
            activePreviewGame.categoryKey && activePreviewGame.categoryKey !== 'general'
              ? [activePreviewGame.categoryKey as DisabilityCategoryId]
              : []
          );
          const guardedTheme = applyThemeGuardrails(contentTheme, uiSpec);
          const themeCss = generateThemeCss(guardedTheme, uiSpec);

          const injectionHead = `
  <link rel="stylesheet" href="/template/shared-ui.css">
  <script src="/template/fit-text.js"></script>
  <script>
    window.INJECTED_QUESTIONS = ${serializedQuestions};
    window.INJECTED_GAME_DATA = ${serializedGameData};
    window.THEME_DOMAIN = ${JSON.stringify(guardedTheme.domain)};
  </script>
  ${themeCss}`;

          if (finalHtml.includes('</head>')) {
            finalHtml = finalHtml.replace('</head>', `${injectionHead}\n</head>`);
          } else {
            finalHtml = injectionHead + finalHtml;
          }

          const autoStart = `
  <script>
    (function() {
      function startPreview() {
        try {
          if (typeof window.applyInjectedQuestions === 'function' && window.INJECTED_QUESTIONS) {
            window.applyInjectedQuestions(window.INJECTED_QUESTIONS);
          }
          if (typeof window.fitAllChoices === 'function') {
            setTimeout(window.fitAllChoices, 50);
            setTimeout(window.fitAllChoices, 200);
          }
        } catch (e) {
          console.warn("Auto-start preview error:", e);
        }
      }
      if (document.readyState === 'complete' || document.readyState === 'interactive') {
        setTimeout(startPreview, 25);
      } else {
        window.addEventListener('DOMContentLoaded', startPreview);
        window.addEventListener('load', startPreview);
      }
    })();
  </script>`;

          if (finalHtml.includes('</body>')) {
            finalHtml = finalHtml.replace('</body>', `${autoStart}\n</body>`);
          } else {
            finalHtml += autoStart;
          }
        }

        setPreviewHtml(finalHtml);
      })
      .catch(err => {
        console.warn('Failed to load showcase template:', err);
        if (!isCancelled) {
          setPreviewHtml(`<!DOCTYPE html><html><body style="margin:0;overflow:hidden;"><iframe src="/template/${encodeURIComponent(activePreviewGame.filename)}" style="width:100vw;height:100vh;border:none;"></iframe></body></html>`);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [activePreviewGame, questions, lessonTitle]);

  // Filter templates by category and search
  const filteredTemplates = SHOWCASE_TEMPLATES.filter(item => {
    const matchesCategory = selectedCategory === 'all' || item.categoryKey === selectedCategory;
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.englishTitle.toLowerCase().includes(query) ||
      item.categoryLabel.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      item.tags.some(tag => tag.toLowerCase().includes(query));

    return matchesCategory && matchesSearch;
  });

  // Handle closing modal on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activePreviewGame) {
        setActivePreviewGame(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activePreviewGame]);

  // Focus iframe for immediate keyboard play
  useEffect(() => {
    if (activePreviewGame && iframeRef.current) {
      const timer = setTimeout(() => {
        try {
          iframeRef.current?.focus();
          iframeRef.current?.contentWindow?.focus();
        } catch { }
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [activePreviewGame]);

  return (
    <div className="bg-white rounded-xl border border-zinc-200 p-4 sm:p-5 flex flex-col h-full shadow-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-zinc-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-zinc-900 text-white flex items-center justify-center text-xs font-bold shrink-0">
              <Gamepad2 className="w-4 h-4" />
            </span>
            <h2 className="text-base sm:text-lg font-bold text-zinc-900 tracking-tight">
              คลังตัวอย่างเทมเพลตเกม (7 รูปแบบ)
            </h2>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-800 border border-zinc-300">
              7 รูปแบบ
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-1">
            ตรงตามโครงสร้างเทมเพลตเกม 7 รูปแบบในส่วนที่ 3 สามารถกดทดลองเล่นหรือเลือกสร้างเกมได้ทันที
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
          {/* Search Input */}
          <div className="relative flex-1 sm:w-60">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="ค้นหาชื่อเกม หรือกลุ่มเด็ก..."
              className="w-full pl-9 pr-7 py-1.5 rounded-lg bg-zinc-50 border border-zinc-300 text-xs text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 text-xs"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Category Filter Pills (Monochrome Style - Standard 7 Categories) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-3 mb-3 scrollbar-none border-b border-zinc-100">
        {CATEGORY_TABS.map(tab => {
          const isActive = selectedCategory === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setSelectedCategory(tab.key)}
              className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors shrink-0 cursor-pointer ${isActive
                ? 'bg-zinc-900 text-white shadow-xs'
                : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 border border-zinc-200'
                }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 7 Template Cards Grid */}
      <div
        className={`grid gap-3.5 overflow-y-auto pr-1 scrollbar-thin ${compact ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
          }`}
      >
        {filteredTemplates.map(item => {
          const IconComponent = item.icon;
          const isSelected = selectedTemplateId === item.id;

          return (
            <div
              key={item.id}
              className={`group bg-white rounded-xl border transition-all flex flex-col justify-between overflow-hidden ${isSelected
                ? 'border-zinc-900 ring-2 ring-zinc-900 shadow-sm'
                : 'border-zinc-200 hover:border-zinc-400 hover:shadow-xs'
                }`}
            >
              {/* Preview Image Banner */}
              <div
                className="relative w-full aspect-video bg-zinc-100 overflow-hidden cursor-pointer shrink-0"
                onClick={() => setActivePreviewGame(item)}
              >
                <img
                  src={`${item.previewImage}?v=20261128`}
                  alt={item.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors duration-200 flex items-center justify-center">
                  <span className="opacity-0 group-hover:opacity-100 transition-all duration-200 px-3 py-1.5 rounded-full bg-white/95 text-zinc-900 text-xs font-bold shadow-md flex items-center gap-1.5 transform translate-y-1 group-hover:translate-y-0">
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>กดเพื่อทดลองเล่น</span>
                  </span>
                </div>
                <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/95 backdrop-blur-xs border border-zinc-200/80 text-zinc-800 text-[10px] font-bold shadow-2xs">
                  <IconComponent className="w-3 h-3 text-zinc-900" />
                  <span>{item.categoryLabel}</span>
                </span>
                <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-zinc-900/80 backdrop-blur-xs text-white text-[10px] font-bold shadow-2xs">
                  รูปแบบที่ {item.orderNumber}
                </span>
              </div>

              {/* Card Body */}
              <div className="p-3.5 pb-2.5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-sm text-zinc-900 group-hover:text-black line-clamp-1">
                    {item.name}
                  </h3>
                  <p className="text-[11px] font-semibold text-zinc-500 mb-1.5">
                    {item.englishTitle}
                  </p>
                  <p className="text-[11px] text-zinc-600 line-clamp-2 leading-relaxed mb-3">
                    {item.description}
                  </p>
                </div>

                {/* Feature Tags */}
                <div className="flex flex-wrap gap-1">
                  {item.tags.map(tag => (
                    <span
                      key={tag}
                      className="text-[10px] font-medium bg-zinc-50 text-zinc-700 px-2 py-0.5 rounded border border-zinc-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Card Actions Footer: ทดลองเล่น & เลือกสร้างเกม */}
              <div className="p-3 pt-2 bg-zinc-50/70 border-t border-zinc-100 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActivePreviewGame(item)}
                  className="flex-1 px-3 py-2 bg-zinc-900 hover:bg-black text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>ทดลองเล่น</span>
                </button>
                {onNavigateToBuilder && item.categoryKey !== 'general' && (
                  <button
                    type="button"
                    onClick={() => onNavigateToBuilder(item.id)}
                    className="px-3 py-2 bg-white hover:bg-zinc-100 text-zinc-800 text-xs font-bold rounded-lg border border-zinc-300 flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    title="เลือกเทมเพลตนี้เพื่อไปสร้างเกม"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-zinc-900" />
                    <span>สร้างเกม</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {filteredTemplates.length === 0 && (
          <div className="col-span-full py-12 text-center text-zinc-400">
            <p className="text-xs font-semibold">ไม่พบเทมเพลตเกมที่ตรงกับคำค้นหา "{searchQuery}"</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="mt-2 text-xs font-bold text-zinc-900 underline cursor-pointer"
            >
              ล้างการค้นหา
            </button>
          </div>
        )}
      </div>

      {/* FULLSCREEN IN-PAGE GAME VIEW (เต็มหน้าจอ 100% ไม่ต้องเป็น Popup) */}
      {activePreviewGame && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col w-screen h-screen overflow-hidden">
          {/* Top Game Navigation Bar */}
          <div className="h-12 sm:h-14 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between px-3 sm:px-6 shrink-0 z-10 text-white">
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setActivePreviewGame(null)}
                className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white text-xs sm:text-sm font-bold border border-zinc-700 transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                title="กลับหน้ารวมเทมเพลต (Esc)"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>กลับหน้ารวมเทมเพลต</span>
              </button>
              <div className="h-5 w-px bg-zinc-700 hidden sm:block" />
              <div className="hidden sm:flex items-center gap-2">
                <span className="font-bold text-sm text-white leading-tight">
                  {activePreviewGame.name}
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-300 font-semibold">
                  {activePreviewGame.categoryLabel}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              {onNavigateToBuilder && activePreviewGame.categoryKey !== 'general' && (
                <button
                  type="button"
                  onClick={() => {
                    const tid = activePreviewGame.id;
                    setActivePreviewGame(null);
                    onNavigateToBuilder(tid);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer shadow-xs border border-zinc-700"
                  title="เลือกเทมเพลตนี้แล้วไปที่หน้าสร้างเกม"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span className="hidden sm:inline">สร้างเกมจากเทมเพลตนี้</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleShareShowcaseHtml}
                disabled={isExporting || !previewHtml}
                className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-700 text-white text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer shadow-xs disabled:cursor-not-allowed"
                title="ดาวน์โหลด export เป็นไฟล์ HTML เดี่ยว เล่นได้ทันทีแบบออฟไลน์"
              >
                {exportSuccess ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-white" />
                    <span className="hidden sm:inline">ดาวน์โหลดแล้ว!</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">ดาวน์โหลด HTML</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (iframeRef.current) {
                    try {
                      iframeRef.current.contentWindow?.location.reload();
                    } catch {
                      const cur = previewHtml;
                      setPreviewHtml('');
                      setTimeout(() => setPreviewHtml(cur), 50);
                    }
                  }
                }}
                className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
                title="เริ่มเกมใหม่ (Reload)"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">เริ่มใหม่</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!document.fullscreenElement) {
                    document.documentElement.requestFullscreen().catch(() => { });
                  } else {
                    document.exitFullscreen().catch(() => { });
                  }
                }}
                className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
                title="ขยายเต็มหน้าจอ"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">เต็มจอ</span>
              </button>
              <button
                type="button"
                onClick={() => setActivePreviewGame(null)}
                className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 hover:text-white transition cursor-pointer ml-1"
                title="ปิด (Esc)"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
          </div>

          {/* Full Screen Iframe Viewport: 100% Width & 100% Height */}
          <div className="flex-1 w-full h-[calc(100vh-3rem)] sm:h-[calc(100vh-3.5rem)] bg-white relative">
            {!previewHtml ? (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-zinc-900 text-center text-white">
                <div className="w-10 h-10 border-4 border-zinc-700 border-t-white rounded-full animate-spin mb-3" />
                <p className="text-xs font-bold text-zinc-200">กำลังประกอบชุดคำถามเข้าสู่เทมเพลตเกม...</p>
              </div>
            ) : (
              <iframe
                key={`${activePreviewGame.id}-${(questions || []).length}-${previewHtml.length}`}
                ref={iframeRef}
                srcDoc={previewHtml}
                className="w-full h-full border-0 block"
                allow="camera; microphone; autoplay; fullscreen"
                sandbox="allow-scripts allow-same-origin allow-modals allow-forms allow-popups"
                title={activePreviewGame.name}
                onLoad={() => {
                  setTimeout(() => {
                    try {
                      iframeRef.current?.focus();
                      iframeRef.current?.contentWindow?.focus();
                    } catch { }
                  }, 150);
                }}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
