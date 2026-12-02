import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { GameConfig, PlayLogEntry, ExtractedLesson, GameTemplateId } from '../../types';
import { GameSummaryModal } from './GameSummaryModal';
import { ExtractedContentPreview } from './ExtractedContentPreview';
import { BearMascot } from '../BearMascot';
import { getTemplateFilename } from '../builder/TemplateShowcase';
import { Gamepad2, ArrowRight, Maximize2, Minimize2, Download, RotateCcw, Check, RefreshCw, X, Columns2, Maximize } from 'lucide-react';
import { bundleStandaloneGameHtml, downloadHtmlFile } from '../../utils/exportHtml';
import { 
  analyzeContentTheme, 
  resolveAccessibilityUISpec, 
  applyThemeGuardrails, 
  generateThemeCss 
} from '../../../shared/themeAdapter.ts';

interface GameContainerProps {
  config: GameConfig | null;
  lesson?: ExtractedLesson | null;
  isExtracting?: boolean;
  onRestartConfig: () => void;
  onSelectTemplate?: (templateId: GameTemplateId) => void;
  selectedTemplateId?: GameTemplateId | null;
  onNavigateToShowcase?: () => void;
  onEditQuestions?: () => void;
  isExpandedFullWidth?: boolean;
  onToggleExpandFullWidth?: () => void;
}

export const GameContainer: React.FC<GameContainerProps> = ({
  config,
  lesson,
  isExtracting,
  onRestartConfig,
  onSelectTemplate,
  selectedTemplateId,
  onNavigateToShowcase,
  onEditQuestions: _onEditQuestions,
  isExpandedFullWidth = false,
  onToggleExpandFullWidth
}) => {
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [logs, setLogs] = useState<PlayLogEntry[]>([]);
  const [isGameCompleted, setIsGameCompleted] = useState<boolean>(false);
  const [showSummaryModal, setShowSummaryModal] = useState<boolean>(false);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [showBreakAlert, setShowBreakAlert] = useState<boolean>(false);
  const [templateHtml, setTemplateHtml] = useState<string>('');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  // Esc key listener to exit fullscreen
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen]);

  const handleShareHtml = async () => {
    if (!templateHtml || !config) return;
    setIsExporting(true);
    try {
      const standalone = await bundleStandaloneGameHtml(
        templateHtml,
        config.lesson?.title || 'แบบทดสอบเกมการศึกษา'
      );
      const safeTitle = (config.lesson?.title || 'เกมการศึกษา').replace(/[/\\?%*:|"<>]/g, '_');
      downloadHtmlFile(standalone, `${safeTitle}_game.html`);
      setExportNotice('ดาวน์โหลดไฟล์ HTML เดี่ยวเรียบร้อย! สามารถเปิดเล่นได้ทันทีแบบออฟไลน์');
      setTimeout(() => setExportNotice(null), 4000);
    } catch (err: any) {
      console.error('Export error:', err);
      alert('เกิดข้อผิดพลาดในการดาวน์โหลดไฟล์ HTML: ' + (err?.message || err));
    } finally {
      setIsExporting(false);
    }
  };

  const templateIframeRef = useRef<HTMLIFrameElement>(null);

  // Pre-load and inject questions into template HTML directly to eliminate mockup fallback
  useEffect(() => {
    if (!config) return;
    const filename = getTemplateFilename(config.templateId);
    let isCancelled = false;

    fetch(`/template/${encodeURIComponent(filename)}`)
      .then(res => res.text())
      .then(rawHtml => {
        if (isCancelled) return;

        const rawItems = config.lesson?.items || [];
        const serializedQuestions = JSON.stringify(rawItems).replace(/<\/script>/gi, '<\\/script>');

        // 3-Layer Architecture: Content Theme + Central UI Design System + Template Mechanics
        const contentTheme = analyzeContentTheme({
          title: config.lesson?.title || '',
          summary: config.lesson?.objective || '',
          keywords: []
        });
        const uiSpec = resolveAccessibilityUISpec(config.targetDisabilities || ['intellectual']);
        const guardedTheme = applyThemeGuardrails(contentTheme, uiSpec);
        const themeCss = generateThemeCss(guardedTheme, uiSpec);

        const serializedGameData = JSON.stringify({
          title: config.lesson?.title || 'แบบทดสอบบทเรียน',
          template: config.templateId,
          disabilityType: config.targetDisabilities?.[0] || 'intellectual',
          targetDisabilities: config.targetDisabilities || [],
          subTraits: config.subTraits || [],
          mediaFeatures: config.mediaFeatures || null,
          questions: rawItems,
          theme: guardedTheme,
          uiSpec
        }).replace(/<\/script>/gi, '<\\/script>');

        const injectionHead = `
  <link rel="stylesheet" href="/template/shared-ui.css">
  <script src="/template/fit-text.js"></script>
  <script>
    window.INJECTED_QUESTIONS = ${serializedQuestions};
    window.INJECTED_GAME_DATA = ${serializedGameData};
    window.THEME_DOMAIN = ${JSON.stringify(guardedTheme.domain)};
  </script>
  <script src="/template/accessibility-runtime.js"></script>
  ${themeCss}
  <style>
    /* ซ่อนเฉพาะแถบระดับ/ด่านจำลองที่ไม่เกี่ยวกับการเล่นจริง */
    #level-indicator,
    #ui-level,
    .mockup-data,
    .mockup-indicator,
    .mockup-level {
      display: none !important;
    }
  </style>`;

        let finalHtml = rawHtml;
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

        setTemplateHtml(finalHtml);
      })
      .catch(err => {
        console.warn('Failed to pre-inject template HTML in GameContainer:', err);
      });

    return () => {
      isCancelled = true;
    };
  }, [config, config?.templateId, config?.lesson?.items]);

  const sendQuestionsToIframe = () => {
    const iframe = templateIframeRef.current;
    if (!iframe || !config?.lesson?.items || config.lesson.items.length === 0) return;

    try {
      // 1. PostMessage to template window
      iframe.contentWindow?.postMessage(
        {
          type: 'INJECT_QUESTIONS',
          questions: config.lesson.items,
          config: config
        },
        '*'
      );

      // 2. Direct property assignment & trigger (same-origin iframe)
      const cw = iframe.contentWindow as any;
      if (cw) {
        cw.INJECTED_QUESTIONS = config.lesson.items;
        cw.INJECTED_GAME_DATA = {
          title: config.lesson.title,
          template: config.templateId,
          questions: config.lesson.items
        };
        if (typeof cw.applyInjectedQuestions === 'function') {
          cw.applyInjectedQuestions(config.lesson.items);
        }
      }
    } catch (err) {
      console.warn('Error injecting questions into iframe:', err);
    }
  };

  // Listen for handshake from iframe when it is ready
  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.data && (e.data.type === 'TEMPLATE_READY' || e.data.type === 'GAME_READY' || e.data.type === 'REQUEST_QUESTIONS')) {
        sendQuestionsToIframe();
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [config, config?.lesson?.items]);

  // Repeated injection intervals to guarantee template receives updated questions
  useEffect(() => {
    if (config?.lesson?.items && config.lesson.items.length > 0) {
      sendQuestionsToIframe();
      const t1 = setTimeout(sendQuestionsToIframe, 80);
      const t2 = setTimeout(sendQuestionsToIframe, 300);
      const t3 = setTimeout(sendQuestionsToIframe, 700);
      const t4 = setTimeout(sendQuestionsToIframe, 1400);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
        clearTimeout(t4);
      };
    }
  }, [config, config?.lesson?.items, config?.templateId]);

  useEffect(() => {
    if (config) {
      setLogs([]);
      setIsGameCompleted(false);
      setShowSummaryModal(false);
      setElapsedSec(0);
      setShowBreakAlert(false);
    }
  }, [config]);

  useEffect(() => {
    if (!config || isPaused || isGameCompleted) return;
    const timer = setInterval(() => {
      setElapsedSec(prev => {
        const next = prev + 1;
        const limitSec = (config.sessionTimeMin || 15) * 60;
        if (next >= limitSec && !showBreakAlert) {
          setShowBreakAlert(true);
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [config, isPaused, isGameCompleted, showBreakAlert]);

  const handleRecordLog = (entry: PlayLogEntry) => {
    setLogs(prev => [...prev, entry]);
  };

  const handleGameComplete = () => {
    setIsGameCompleted(true);
    setShowSummaryModal(true);
  };

  const handleRestart = () => {
    setLogs([]);
    setIsGameCompleted(false);
    setShowSummaryModal(false);
    setElapsedSec(0);
    setShowBreakAlert(false);
    // Reload iframe if in template mode
    if (templateIframeRef.current) {
      const src = templateIframeRef.current.src;
      templateIframeRef.current.src = '';
      setTimeout(() => {
        if (templateIframeRef.current) templateIframeRef.current.src = src;
      }, 50);
    }
  };

  const handleTemplateIframeLoad = () => {
    if (!config || !templateIframeRef.current) return;
    sendQuestionsToIframe();
    setTimeout(sendQuestionsToIframe, 100);
    setTimeout(sendQuestionsToIframe, 350);
    try {
      templateIframeRef.current.focus();
      templateIframeRef.current.contentWindow?.focus();
    } catch { }
  };

  // If no game generated yet: Show Extraction Loader, Extracted Content, or Placeholder
  if (!config) {
    if (isExtracting) {
      return (
        <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-white border border-zinc-200 rounded-xl min-h-[480px]">
          <div className="w-12 h-12 rounded-full border-4 border-zinc-200 border-t-zinc-900 animate-spin mb-4" />
          <h3 className="text-base font-bold text-zinc-900 mb-1 flex items-center justify-center gap-1.5">
            กำลังถอดเนื้อหาและวิเคราะห์บทเรียน
          </h3>
          <p className="text-xs text-zinc-500 max-w-sm mt-1">
            ระบบกำลังดาวน์โหลดสื่อ วิเคราะห์แก่นความรู้ และสร้างชุดคำถามสำหรับผู้เรียน กรุณารอสักครู่...
          </p>
        </div>
      );
    }

    if (lesson) {
      return (
        <ExtractedContentPreview
          lesson={lesson}
          onSelectTemplate={onSelectTemplate}
          selectedTemplateId={selectedTemplateId}
        />
      );
    }

    return (
      <div className="h-full flex flex-col items-center justify-center p-8 sm:p-12 text-center bg-white border border-zinc-200 rounded-xl min-h-[500px]">
        <div className="w-16 h-16 rounded-2xl bg-zinc-100 border border-zinc-200 flex items-center justify-center mb-4 text-zinc-700 shadow-2xs">
          <BearMascot expression="normal" size={44} />
        </div>
        <h3 className="text-base font-bold text-zinc-900 mb-1.5">
          ยังไม่ได้ถอดเนื้อหาบทเรียน
        </h3>
        <p className="text-xs text-zinc-500 max-w-md leading-relaxed mb-6">
          วางลิงก์สื่อจาก OKRP ในส่วนที่ 1 ด้านซ้าย แล้วกด <b className="text-zinc-800">"ถอดเนื้อหา"</b> เพื่อให้ระบบดึงข้อมูลและเตรียมชุดคำถาม หรือคลิกแท็บ <b className="text-zinc-800">"ตัวอย่างเทมเพลตเกม"</b> ด้านบน เพื่อทดลองเล่นเกมทั้ง 7 รูปแบบ
        </p>

        {onNavigateToShowcase && (
          <button
            type="button"
            onClick={onNavigateToShowcase}
            className="px-4 py-2.5 bg-zinc-900 hover:bg-black text-white text-xs font-bold rounded-lg flex items-center gap-2 transition-all shadow-xs cursor-pointer"
          >
            <Gamepad2 className="w-4 h-4" />
            <span>ดูและทดลองเล่นตัวอย่างเทมเพลตเกม (7)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    );
  }

  const templateFilename = getTemplateFilename(config.templateId);

  return (
    <>
      <div className="flex flex-col h-full bg-zinc-50 rounded-xl border border-zinc-200 overflow-hidden">
        {/* Game Preview Toolbar - Clean border separation */}
        <div className="w-full bg-white border-b border-zinc-200 px-3 py-2 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span className="text-xs font-bold text-zinc-900 truncate">
              {config.lesson.title}
            </span>
            <span className="text-[10px] font-semibold text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded border border-zinc-200 shrink-0 hidden sm:inline">
              {config.lesson.items?.length || 0} ข้อ
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleRestart}
              className="p-1.5 sm:px-2.5 sm:py-1 rounded-md text-zinc-700 bg-zinc-100 hover:bg-zinc-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              title="เริ่มเล่นเกมใหม่"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">เริ่มใหม่</span>
            </button>

            <button
              type="button"
              onClick={handleShareHtml}
              disabled={isExporting || !templateHtml}
              className="px-2.5 py-1 rounded-md text-zinc-900 bg-zinc-100 hover:bg-zinc-200 disabled:opacity-50 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors border border-zinc-300"
              title="ดาวน์โหลด export เป็นไฟล์ HTML เดี่ยว เล่นได้ทันทีแบบออฟไลน์"
            >
              {isExporting ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-zinc-900" />
                  <span>กำลังเตรียม...</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>ดาวน์โหลด HTML</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsFullscreen(true)}
              className="px-2.5 py-1 rounded-md text-white bg-[#8C2418] hover:bg-[#701B11] text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
              title="เปิดเล่นเกมแบบเต็มจอ 100% (กด Esc เพื่อออก)"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>เล่นเต็มจอ</span>
            </button>

            {/* Toggle Split View (ครึ่งหน้า) vs Full Width View (เต็มหน้า) - อยู่ขวาสุดข้างปุ่มแชร์ */}
            {onToggleExpandFullWidth && (
              <button
                type="button"
                onClick={onToggleExpandFullWidth}
                className="px-2.5 py-1 rounded-md text-zinc-900 bg-zinc-100 hover:bg-zinc-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors border border-zinc-300 shadow-2xs"
                title={isExpandedFullWidth ? 'ย่อขนาดกลับเป็นครึ่งหน้า (Split View 50:50)' : 'ขยายเต็มหน้าจอเวิร์กสเปซ'}
              >
                {isExpandedFullWidth ? (
                  <>
                    <Columns2 className="w-3.5 h-3.5 text-zinc-700" />
                    <span>ย่อขนาดเป็นครึ่งหน้า</span>
                  </>
                ) : (
                  <>
                    <Maximize className="w-3.5 h-3.5 text-zinc-700" />
                    <span>ขยายเต็มหน้า</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Game Content Viewport */}
        <div className="flex-1 p-1 sm:p-2 flex items-center justify-center overflow-hidden">
          <div className="w-full h-full flex flex-col items-center justify-center">
            {/* Pause overlay */}
            {isPaused ? (
              <div className="w-full bg-white border border-zinc-200 p-8 rounded-xl text-center shadow-xs max-w-md">
                <h4 className="text-base font-bold text-zinc-900 mb-2">พักเกมชั่วคราว</h4>
                <p className="text-xs text-zinc-500 mb-4">ผู้เรียนสามารถพักสายตาหรือผ่อนคลายได้ตามต้องการ</p>
                <button
                  type="button"
                  onClick={() => setIsPaused(false)}
                  className="px-5 py-2 bg-black text-white font-bold text-xs rounded-lg cursor-pointer"
                >
                  เล่นต่อ
                </button>
              </div>
            ) : (
              /* Primary View: Rich Animated HTML Template with Injected Questions */
              <div className="w-full flex-1 flex flex-col items-center">
                <div className="w-full h-[580px] sm:h-[640px] lg:h-[calc(100vh-170px)] max-h-[740px] min-h-[480px] rounded-xl overflow-hidden border border-zinc-300 bg-white shadow-xs relative">
                  {!templateHtml ? (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-zinc-50 text-center">
                      <div className="w-10 h-10 border-4 border-zinc-200 border-t-zinc-900 rounded-full animate-spin mb-3" />
                      <p className="text-xs font-bold text-zinc-700">กำลังประกอบชุดคำถามเข้าสู่ด่านเกม...</p>
                      <p className="text-[11px] text-zinc-400 mt-1">กรุณารอสักครู่ ระบบกำลังจัดเตรียมเกมพร้อมโจทย์จริง</p>
                    </div>
                  ) : (
                    <iframe
                      key={`${config.templateId}-${(config.lesson.items || []).length}-${templateHtml.length}`}
                      ref={templateIframeRef}
                      srcDoc={templateHtml}
                      className="w-full h-full border-0 block"
                      allow="camera; microphone; autoplay; fullscreen"
                      sandbox="allow-scripts allow-same-origin allow-modals allow-forms"
                      title={`เกม ${config.lesson.title}`}
                      onLoad={handleTemplateIframeLoad}
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* End of Game Modal */}
        {showSummaryModal && (
          <GameSummaryModal
            config={config}
            logs={logs}
            onRestart={handleRestart}
            onClose={() => setShowSummaryModal(false)}
          />
        )}
      </div>

      {/* FULLSCREEN OVERLAY VIEW (ขยายเล่นเต็มจอ 100vw x 100vh หลุดพ้นจากกรอบสมุด 100%) */}
      {isFullscreen && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[999999] bg-[#0c121e] flex flex-col w-screen h-screen overflow-hidden font-['Noto_Sans_Thai',sans-serif]">
          {/* Top Fullscreen Toolbar */}
          <div className="h-12 sm:h-14 bg-gradient-to-r from-[#172238] via-[#1E2E4B] to-[#172238] border-b-2 border-[#D4A247]/60 flex items-center justify-between px-3 sm:px-6 shrink-0 z-10 text-white shadow-lg">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                className="px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-[#253655] hover:bg-[#324872] active:bg-[#1D2B44] text-[#F5D273] border-2 border-[#D4A247]/70 text-xs sm:text-sm font-extrabold shadow-[0_2px_0_#0F172A] active:translate-y-0.5 transition-all flex items-center gap-1.5 cursor-pointer"
                title="ย่อจอกลับหน้าหลัก (Esc)"
              >
                <Minimize2 className="w-4 h-4" />
                <span>ออกจากเต็มจอ (Esc)</span>
              </button>
              <div className="h-5 w-px bg-[#D4A247]/30 hidden sm:block" />
              <div className="hidden sm:flex items-center gap-2">
                <span className="font-bold text-sm text-[#F4E6C8] leading-tight truncate">
                  {config.lesson.title}
                </span>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#C9883E] border border-[#5E4225] text-[#FFF7E8] font-bold shrink-0">
                  {config.lesson.items?.length || 0} ข้อ
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={handleRestart}
                className="px-2.5 py-1.5 rounded-lg bg-[#253655] hover:bg-[#324872] border border-[#D4A247]/40 text-[#F4E6C8] text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                title="เริ่มเกมใหม่ (Reload)"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">เริ่มใหม่</span>
              </button>

              <button
                type="button"
                onClick={handleShareHtml}
                disabled={isExporting || !templateHtml}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#DCA446] to-[#C9933B] hover:from-[#E5BA5A] hover:to-[#DCA446] text-[#2E1C08] text-xs font-extrabold border-2 border-[#4A3414] transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                title="ดาวน์โหลด export เป็นไฟล์ HTML เดี่ยว เล่นได้ทันทีแบบออฟไลน์"
              >
                {isExporting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>กำลังเตรียม...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" />
                    <span>ดาวน์โหลด HTML</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                className="p-1.5 rounded-lg bg-[#253655] hover:bg-[#324872] border border-[#D4A247]/40 text-[#F4E6C8] hover:text-white transition cursor-pointer ml-1"
                title="ปิดเต็มจอ (Esc)"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
          </div>

          {/* Fullscreen Iframe - Clean 100% display with ZERO book borders */}
          <div className="flex-1 w-full h-full bg-slate-950 relative overflow-hidden">
            <iframe
              srcDoc={templateHtml}
              className="w-full h-full border-0 block"
              allow="camera; microphone; autoplay; fullscreen"
              sandbox="allow-scripts allow-same-origin allow-modals allow-forms"
              title={`เกม ${config.lesson.title}`}
              onLoad={handleTemplateIframeLoad}
            />
          </div>
        </div>,
        document.body
      )}

      {/* Export Notification Toast */}
      {exportNotice && (
        <div className="fixed bottom-5 right-5 z-50 bg-zinc-900 text-white px-4 py-3 rounded-xl shadow-lg border border-zinc-700 flex items-center gap-2.5 text-xs font-bold animate-in fade-in slide-in-from-bottom-2">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{exportNotice}</span>
        </div>
      )}
    </>
  );
};
