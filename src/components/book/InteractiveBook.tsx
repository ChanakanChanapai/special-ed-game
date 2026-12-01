import React, { useState, useRef, useEffect } from 'react';
import { BookCoverCrest } from './BookCoverCrest';
import {
  ShowcaseTemplateItem,
  SHOWCASE_TEMPLATES
} from '../builder/TemplateShowcase';
import {
  ExtractedLesson,
  DisabilityCategoryId,
  AccessibilityFeatureKey,
  GameTemplateId,
  DifficultyLevel,
  GameConfig,
  ContentItem
} from '../../types';
import { ContentSection } from '../builder/ContentSection';
import { LearnerTypeSection } from '../builder/LearnerTypeSection';
import { TemplateSection } from '../builder/TemplateSection';
import { RecommendationSection } from '../builder/RecommendationSection';
import { CreateGameButton } from '../builder/CreateGameButton';
import { QuestionEditorView } from '../game/QuestionEditorView';
import { ExtractedLessonView } from '../game/ExtractedLessonView';
import { GameContainer } from '../game/GameContainer';
import {
  Sparkles,
  Gamepad2,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  X,
  Play,
  RotateCcw,
  Download,
  Check,
  Wand2,
  Rocket,
  ArrowLeft,
  Skull,
  Layers,
  Store,
  Volume2
} from 'lucide-react';
import { downloadHtmlFile } from '../../utils/exportHtml';

export interface InteractiveBookProps {
  // Builder states & props
  lesson: ExtractedLesson | null;
  isExtracting: boolean;
  setIsExtracting: (extracting: boolean) => void;
  selectedCategories: DisabilityCategoryId[];
  features: Record<AccessibilityFeatureKey, boolean>;
  autoEnabledKeys: AccessibilityFeatureKey[];
  difficulty: DifficultyLevel;
  choicesCount: 2 | 3 | 4;
  hintTimeSec: number;
  sessionTimeMin: 10 | 15 | 20;
  timerEnabled: boolean;
  selectedTemplateId: GameTemplateId | null;
  questions: ContentItem[];
  isGeneratingQuestions: boolean;
  isGeneratingGame: boolean;
  activeGameConfig: GameConfig | null;
  onLessonExtracted: (lesson: ExtractedLesson | null) => void;
  onCategoriesChange: (categories: DisabilityCategoryId[]) => void;
  onFeaturesChange: (features: Record<AccessibilityFeatureKey, boolean>) => void;
  onDifficultyChange: (difficulty: DifficultyLevel) => void;
  onChoicesCountChange: (count: 2 | 3 | 4) => void;
  onHintTimeChange: (sec: number) => void;
  onSessionTimeChange: (min: 10 | 15 | 20) => void;
  onTimerEnabledChange: (enabled: boolean) => void;
  onTemplateSelect: (templateId: GameTemplateId) => void;
  onGenerateQuestions: () => void;
  onGenerateGame: () => void;
  onQuestionsChange: (questions: ContentItem[]) => void;
  currentSpread?: number;
  onSpreadChange?: (spread: number) => void;
  isOpen?: boolean;
  onToggleOpen?: (open: boolean) => void;
  onOpenHelpModal?: () => void;
}

// ============================================================
// Storyteller Web Audio Synthesizer (Zero-dependency, offline)
// ============================================================
function playStorytellerSound(type: 'open' | 'close' | 'flip' | 'unclasp') {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    const now = ctx.currentTime;

    // 1. Unclasp / button pop sound
    if (type === 'unclasp') {
      const osc = ctx.createOscillator();
      const clickGain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.08);

      clickGain.gain.setValueAtTime(0.38, now);
      clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

      osc.connect(clickGain);
      clickGain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);

      // Leather rustle friction
      const bufferSize = Math.floor(ctx.sampleRate * 0.16);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * 0.45;
      }
      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.exponentialRampToValueAtTime(400, now + 0.16);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      noiseSource.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noiseSource.start(now);
      return;
    }

    // 2. Paper rustle / whoosh noise
    const duration = type === 'flip' ? 0.38 : 0.48;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * 0.7;
    }
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(type === 'open' ? 1400 : type === 'close' ? 900 : 1150, now);
    filter.frequency.exponentialRampToValueAtTime(type === 'open' ? 650 : 500, now + duration);
    filter.Q.setValueAtTime(1.4, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(type === 'open' ? 0.22 : 0.16, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noiseSource.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noiseSource.start(now);

    // 3. Wooden latch / snap thump for open & close
    if (type === 'open' || type === 'close') {
      const osc = ctx.createOscillator();
      const clickGain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(type === 'open' ? 440 : 320, now);
      osc.frequency.exponentialRampToValueAtTime(type === 'open' ? 120 : 80, now + 0.08);

      clickGain.gain.setValueAtTime(0.25, now);
      clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

      osc.connect(clickGain);
      clickGain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    }
  } catch {
    // Graceful fallback if audio context blocked
  }
}

export const InteractiveBook: React.FC<InteractiveBookProps> = ({
  lesson,
  isExtracting,
  setIsExtracting,
  selectedCategories,
  features,
  autoEnabledKeys,
  difficulty,
  choicesCount,
  hintTimeSec,
  sessionTimeMin,
  timerEnabled,
  selectedTemplateId,
  questions,
  isGeneratingQuestions,
  isGeneratingGame,
  activeGameConfig,
  onLessonExtracted,
  onCategoriesChange,
  onFeaturesChange,
  onDifficultyChange,
  onChoicesCountChange,
  onHintTimeChange,
  onSessionTimeChange,
  onTimerEnabledChange,
  onTemplateSelect,
  onGenerateQuestions,
  onGenerateGame,
  onQuestionsChange,
  currentSpread: controlledSpread,
  onSpreadChange,
  isOpen: controlledOpen,
  onToggleOpen,
  onOpenHelpModal
}) => {
  // Book open/closed state (internal with optional controlled support)
  const [internalIsOpen, setInternalIsOpen] = useState<boolean>(false);
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalIsOpen;
  const setIsOpen = (nextOpen: boolean) => {
    setInternalIsOpen(nextOpen);
    if (onToggleOpen) onToggleOpen(nextOpen);
  };

  // Spreads: 1 = Pages 1 & 2 (สารบัญ & เกม 1-3), 2 = Pages 3 & 4 (เกม 4-7), 3 = Pages 5 & 6 (หน้าสร้างเกม)
  const [internalSpread, setInternalSpread] = useState<number>(1);
  const currentSpread = controlledSpread !== undefined ? controlledSpread : internalSpread;
  const setCurrentSpread = (nextSpread: number) => {
    setInternalSpread(nextSpread);
    if (onSpreadChange) onSpreadChange(nextSpread);
  };

  // Storyteller 3D Animation States (unclasping -> opening -> open -> closing -> snapping -> closed)
  const [animPhase, setAnimPhase] = useState<
    'closed' | 'unclasping' | 'opening' | 'open' | 'closing' | 'snapping'
  >(isOpen ? 'open' : 'closed');
  const [pageFlipDir, setPageFlipDir] = useState<'next' | 'prev' | null>(null);

  // Folded-paper sheet state for Spread 4 (Game Builder)
  const [builderPaperPhase, setBuilderPaperPhase] = useState<
    'folded' | 'unfolding' | 'unfolded' | 'folding'
  >('folded');
  const paperTimerRef = useRef<number | null>(null);

  const clearPaperTimer = () => {
    if (paperTimerRef.current !== null) {
      window.clearTimeout(paperTimerRef.current);
      paperTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearPaperTimer();
  }, []);

  const unfoldBuilderPaper = () => {
    clearPaperTimer();
    playStorytellerSound('flip');
    setBuilderPaperPhase('unfolding');
    paperTimerRef.current = window.setTimeout(() => {
      setBuilderPaperPhase('unfolded');
      paperTimerRef.current = null;
    }, 1250);
  };

  const foldBuilderPaper = (onFolded?: () => void) => {
    clearPaperTimer();
    playStorytellerSound('flip');
    setBuilderPaperPhase('folding');
    paperTimerRef.current = window.setTimeout(() => {
      setBuilderPaperPhase('folded');
      paperTimerRef.current = null;
      if (onFolded) {
        // Brief pause so user sees the folded paper tucked back in the book before flipping away
        paperTimerRef.current = window.setTimeout(() => {
          onFolded();
          paperTimerRef.current = null;
        }, 160);
      }
    }, 1150);
  };

  // Synchronize animPhase when controlled isOpen changes
  useEffect(() => {
    if (isOpen && (animPhase === 'closed' || animPhase === 'closing')) {
      setAnimPhase('open');
    } else if (!isOpen && (animPhase === 'open' || animPhase === 'opening')) {
      setAnimPhase('closed');
    }
  }, [isOpen]);

  // Storyteller: Fluid Button Unfasten & 3D Cover Opening
  const handleOpenBook = () => {
    if (animPhase !== 'closed') return;
    setAnimPhase('unclasping');
    playStorytellerSound('unclasp');

    // 1. Button lifts & pops, strap unloops smoothly (260ms)
    setTimeout(() => {
      setAnimPhase('opening');
      playStorytellerSound('open');
    }, 260);

    // 2. 3D Cover swings open to reveal pages (860ms)
    setTimeout(() => {
      setIsOpen(true);
      setAnimPhase('open');
    }, 860);
  };

  // Storyteller: 3D Cover Swing Shut & Button Clasp Snap
  const handleCloseBook = () => {
    if (animPhase !== 'open') return;
    const performClose = () => {
      setAnimPhase('closing');
      playStorytellerSound('close');

      // 1. Cover swings back shut (540ms)
      setTimeout(() => {
        setAnimPhase('snapping');
        playStorytellerSound('unclasp');
      }, 540);

      // 2. Strap wraps & button snaps securely into place (860ms)
      setTimeout(() => {
        setIsOpen(false);
        setAnimPhase('closed');
      }, 860);
    };

    if (currentSpread === 4 && builderPaperPhase !== 'folded') {
      foldBuilderPaper(performClose);
    } else {
      performClose();
    }
  };

  // Storyteller: Turn pages smoothly between spreads with paper flip sound
  const handleFlipToSpread = (targetSpread: number) => {
    if (pageFlipDir !== null) return;
    if (targetSpread === currentSpread) {
      if (targetSpread === 4 && builderPaperPhase === 'folded') {
        unfoldBuilderPaper();
      }
      return;
    }

    const performFlip = (dest: number) => {
      const dir = dest > currentSpread ? 'next' : 'prev';
      playStorytellerSound('flip');
      if (dest === 4) {
        clearPaperTimer();
        setBuilderPaperPhase('folded');
      }
      setPageFlipDir(dir);
      // At exact 90-degree midpoint (280ms of 560ms symmetric ease-in-out), swap spread seamlessly
      setTimeout(() => {
        setCurrentSpread(dest);
      }, 280);
      // Complete animation at 560ms
      setTimeout(() => {
        setPageFlipDir(null);
        if (dest === 4) {
          // Brief pause showing the folded paper sheet inside Spread 4, then unfold to full screen
          paperTimerRef.current = window.setTimeout(() => {
            unfoldBuilderPaper();
          }, 220);
        }
      }, 560);
    };

    if (currentSpread === 4 && builderPaperPhase !== 'folded') {
      foldBuilderPaper(() => performFlip(targetSpread));
    } else {
      performFlip(targetSpread);
    }
  };



  // Modal preview game
  const [activePreviewGame, setActivePreviewGame] = useState<ShowcaseTemplateItem | null>(null);
  const [previewTimestamp, setPreviewTimestamp] = useState<number>(Date.now());
  const [previewHtml, setPreviewHtml] = useState<string>('');
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportSuccess, setExportSuccess] = useState<boolean>(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Click anywhere on page to flip (ignoring interactive elements like buttons, inputs, etc.)
  const handlePageClick = (e: React.MouseEvent, direction: 'next' | 'prev') => {
    // If text was selected by dragging, ignore click
    const selection = window.getSelection();
    if (selection && selection.toString().trim().length > 0) {
      return;
    }

    const target = e.target as HTMLElement;
    if (
      target.closest('button') ||
      target.closest('input') ||
      target.closest('textarea') ||
      target.closest('select') ||
      target.closest('a') ||
      target.closest('label') ||
      target.closest('iframe') ||
      target.closest('[role="button"]') ||
      target.closest('.no-page-flip') ||
      target.closest('[data-no-flip]')
    ) {
      return;
    }
    if (direction === 'next') {
      if (currentSpread < 4) {
        handleFlipToSpread(currentSpread + 1);
      }
    } else if (direction === 'prev') {
      if (currentSpread > 1) {
        handleFlipToSpread(currentSpread - 1);
      } else {
        // Flipping left from Page 1 closes the book with cover & clasp animation!
        handleCloseBook();
      }
    }
  };

  // Keyboard navigation: ArrowLeft (Prev) & ArrowRight (Next)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (animPhase !== 'open' || activePreviewGame) return;
      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.tagName === 'INPUT' ||
          activeEl.tagName === 'TEXTAREA' ||
          activeEl.tagName === 'SELECT' ||
          (activeEl as HTMLElement).isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        if (currentSpread < 4) {
          e.preventDefault();
          handleFlipToSpread(currentSpread + 1);
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        if (currentSpread > 1) {
          e.preventDefault();
          handleFlipToSpread(currentSpread - 1);
        } else if (currentSpread === 1) {
          e.preventDefault();
          handleCloseBook();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [animPhase, currentSpread, pageFlipDir, activePreviewGame]);

  // Close fullscreen preview on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activePreviewGame) {
        setActivePreviewGame(null);
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [activePreviewGame]);

  // Touch swipe support (Swipe Left = Next, Swipe Right = Prev)
  const touchStartXRef = useRef<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartXRef.current;
    if (Math.abs(diff) > 45) {
      if (diff < 0 && currentSpread < 4) {
        handleFlipToSpread(currentSpread + 1);
      } else if (diff > 0 && currentSpread > 1) {
        handleFlipToSpread(currentSpread - 1);
      }
    }
    touchStartXRef.current = null;
  };


  // Page 6 sub-tab: 'content' | 'questions' | 'game'
  const [page6Tab, setPage6Tab] = useState<'content' | 'questions' | 'game'>('questions');

  // When lesson is extracted and no questions exist yet, switch to 'content'
  useEffect(() => {
    if (lesson && (!questions || questions.length === 0)) {
      setPage6Tab('content');
    }
  }, [lesson]);

  // When questions are generated, switch to 'questions'
  useEffect(() => {
    if (questions && questions.length > 0) {
      setPage6Tab('questions');
    }
  }, [questions]);

  // When activeGameConfig is generated, focus the game preview tab on Page 6
  useEffect(() => {
    if (activeGameConfig) {
      setPage6Tab('game');
    }
  }, [activeGameConfig]);

  // Load preview HTML for showcase modal
  useEffect(() => {
    if (!activePreviewGame) {
      setPreviewHtml('');
      return;
    }
    setPreviewTimestamp(Date.now());
    let isCancelled = false;
    fetch(`/template/${encodeURIComponent(activePreviewGame.filename)}?t=${Date.now()}`)
      .then(res => {
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return res.text();
      })
      .then(rawHtml => {
        if (!isCancelled) {
          setPreviewHtml(rawHtml);
        }
      })
      .catch(err => console.error('Failed to load showcase HTML:', err));

    return () => {
      isCancelled = true;
    };
  }, [activePreviewGame]);

  const handleExportShowcaseHtml = () => {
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

  // Jump from Game card directly to Builder (Page 5-6) with that template selected
  const handleSelectTemplateAndGoToBuilder = (templateId: GameTemplateId) => {
    onTemplateSelect(templateId);
    handleFlipToSpread(4);
    if (activePreviewGame) {
      setActivePreviewGame(null);
    }
  };

  // Games matching user's requests (11 accessible & educational offline games)
  const orderedGames = [
    SHOWCASE_TEMPLATES.find(t => t.id === 'subway_runner')!,
    SHOWCASE_TEMPLATES.find(t => t.id === 'fishing')!,
    SHOWCASE_TEMPLATES.find(t => t.id === 'card_matching')!,
    SHOWCASE_TEMPLATES.find(t => t.id === 'fill_in_blank')!,
    SHOWCASE_TEMPLATES.find(t => t.id === 'wave_play_ar_world')!,
    SHOWCASE_TEMPLATES.find(t => t.id === 'categorize')!,
    SHOWCASE_TEMPLATES.find(t => t.id === 'race_finish')!,
    SHOWCASE_TEMPLATES.find(t => t.id === 'answer_meteor')!,
    SHOWCASE_TEMPLATES.find(t => t.id === 'bear_cashier')!,
    SHOWCASE_TEMPLATES.find(t => t.id === 'quiz_jenga_3d')!,
    SHOWCASE_TEMPLATES.find(t => t.id === 'escape_the_school')!,
  ].filter(Boolean);

  // Field Journal Warm Ivory-Cream Parchment Paper Style
  const parchmentPaperStyle: React.CSSProperties = {
    backgroundColor: '#F3E9D2',
    backgroundImage: `
      radial-gradient(ellipse at 50% 45%, rgba(252, 247, 235, 0.72) 0%, rgba(240, 227, 198, 0.45) 75%, rgba(212, 190, 148, 0.55) 100%)
    `,
  };

  // Antique Brass Filigree Corner Bracket for Grimoire Cover
  const GrimoireCorner = ({ position }: { position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' }) => {
    const getTransform = () => {
      switch (position) {
        case 'top-left': return '';
        case 'top-right': return 'scaleX(-1)';
        case 'bottom-left': return 'scaleY(-1)';
        case 'bottom-right': return 'scale(-1)';
      }
    };
    const getPosClass = () => {
      switch (position) {
        case 'top-left': return 'top-0 left-0';
        case 'top-right': return 'top-0 right-0';
        case 'bottom-left': return 'bottom-0 left-0';
        case 'bottom-right': return 'bottom-0 right-0';
      }
    };

    return (
      <div
        className={`absolute ${getPosClass()} w-14 h-14 sm:w-16 sm:h-16 pointer-events-none z-30 select-none`}
        style={{ transform: getTransform() }}
      >
        <svg viewBox="0 0 64 64" fill="none" className="w-full h-full drop-shadow-[0_2px_5px_rgba(0,0,0,0.65)]">
          <path
            d="M0 0 L48 0 C44 8 48 16 40 24 C32 32 40 38 34 46 C26 40 18 44 8 48 L0 48 Z"
            fill="url(#grimoireBrassGrad)"
            stroke="#4A3414"
            strokeWidth="2"
          />
          <path
            d="M4 4 L40 4 C36 10 39 15 33 21 C27 27 32 32 28 38 L4 38 Z"
            stroke="#F4D068"
            strokeWidth="1.2"
            strokeOpacity="0.85"
          />
          <circle cx="16" cy="16" r="4.5" fill="#543B14" stroke="#DCA446" strokeWidth="1.5" />
          <circle cx="15" cy="15" r="1.5" fill="#FFF2A3" />
          <circle cx="34" cy="10" r="2.5" fill="#543B14" stroke="#DCA446" strokeWidth="1" />
          <circle cx="10" cy="34" r="2.5" fill="#543B14" stroke="#DCA446" strokeWidth="1" />
          <defs>
            <linearGradient id="grimoireBrassGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F5D273" />
              <stop offset="50%" stopColor="#C9933B" />
              <stop offset="100%" stopColor="#7A4E15" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    );
  };

  // Delicate Field Journal botanical double-line frame
  const VintagePageBorder = ({ side = 'left' }: { side?: 'left' | 'right' }) => {
    const isLeft = side === 'left';
    return (
      <div
        className={`pointer-events-none absolute top-2.5 bottom-2.5 border border-[#8C7351]/35 rounded-sm z-20 ${isLeft
            ? 'left-2.5 right-5 sm:right-6'
            : 'left-5 sm:left-6 right-2.5'
          }`}
      >
        <div className="absolute inset-[3px] border border-[#8C7351]/20 rounded-2xs" />
        <span className="absolute -top-0.5 -left-0.5 w-2 h-2 border-t-[1.5px] border-l-[1.5px] border-[#748F6E]/70" />
        <span className="absolute -top-0.5 -right-0.5 w-2 h-2 border-t-[1.5px] border-r-[1.5px] border-[#748F6E]/70" />
        <span className="absolute -bottom-0.5 -left-0.5 w-2 h-2 border-b-[1.5px] border-l-[1.5px] border-[#748F6E]/70" />
        <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 border-b-[1.5px] border-r-[1.5px] border-[#748F6E]/70" />
      </div>
    );
  };

  // Field Journal Quest-Card Game Entry (taped photo frame + vertical colored ribbon badge)
  const renderStorybookGameItem = (
    game: ShowcaseTemplateItem,
    displayNumber: number,
    idxOnPage: number,
    _totalOnPage = 3
  ) => {
    const ribbonColors = [
      { bg: '#C47D75', border: '#9E5B53' }, // Dusty Rose
      { bg: '#6D89A3', border: '#4E6880' }, // Slate Blue
      { bg: '#748F6E', border: '#546E4E' }, // Sage Green
      { bg: '#B8925A', border: '#8F6D3C' }, // Warm Ochre
    ];
    const ribbon = ribbonColors[(displayNumber - 1) % ribbonColors.length];

    return (
      <div
        key={game.id}
        className="relative flex items-center gap-3 sm:gap-3.5 bg-[#FAF4E4]/95 border border-[#D4C09B] rounded-xl p-2 sm:p-2.5 pl-4 sm:pl-5 shadow-[0_2px_8px_rgba(61,38,20,0.08)] hover:shadow-[0_4px_12px_rgba(61,38,20,0.14)] transition-shadow"
      >
        {/* Vertical Colored Bookmark Ribbon on Left Edge */}
        <div
          className="absolute left-1.5 top-0 w-2.5 sm:w-3 h-9 sm:h-10 rounded-b-xs shadow-xs pointer-events-none flex items-end justify-center"
          style={{
            backgroundColor: ribbon.bg,
            borderLeft: `1px solid ${ribbon.border}`,
            borderRight: `1px solid ${ribbon.border}`,
            clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)',
          }}
        />

        {/* Taped Journal Photo Frame */}
        <div className="relative shrink-0 p-1">
          {/* Masking Tape Strips on Top-Left & Bottom-Right */}
          <div className="pointer-events-none absolute -top-0.5 -left-0.5 w-6 h-2.5 bg-[#E6D3AA]/85 border border-[#C4AE80]/60 -rotate-12 z-20 shadow-2xs" />
          <div className="pointer-events-none absolute -bottom-0.5 -right-0.5 w-6 h-2.5 bg-[#E6D3AA]/85 border border-[#C4AE80]/60 -rotate-12 z-20 shadow-2xs" />

          <div className="relative z-10 w-28 sm:w-32 aspect-video rounded-md border-[1.5px] border-[#8C7351] overflow-hidden bg-[#EBD9B2] flex items-center justify-center shadow-[0_3px_8px_rgba(46,28,8,0.22)]">
            <img
              src={`${game.previewImage}?v=20261128`}
              alt={game.name}
              onError={(e) => {
                const target = e.currentTarget;
                if (!target.dataset.fallback && target.src.includes('.png')) {
                  target.dataset.fallback = 'jpg';
                  target.src = target.src.replace('.png', '.jpg');
                } else {
                  target.style.display = 'none';
                }
              }}
              className="relative z-10 w-full h-full object-cover"
            />
            <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none bg-[#1E2E4B]">
              {game.id === 'answer_meteor' ? (
                <Rocket className="w-6 h-6 text-[#F5D273]" />
              ) : game.id === 'escape_the_school' ? (
                <Skull className="w-6 h-6 text-[#F5D273]" />
              ) : game.id === 'quiz_jenga_3d' ? (
                <Layers className="w-6 h-6 text-[#F5D273]" />
              ) : game.id === 'bear_cashier' ? (
                <Store className="w-6 h-6 text-[#F5D273]" />
              ) : game.id === 'whack_a_mole' ? (
                <Volume2 className="w-6 h-6 text-[#F5D273]" />
              ) : (
                <Gamepad2 className="w-6 h-6 text-[#F5D273]/70" />
              )}
            </div>
          </div>
        </div>

        {/* Editorial Text & Actions */}
        <div className="flex-1 min-w-0 flex flex-col items-start text-left">
          <div className="flex flex-wrap items-center justify-between gap-1.5 w-full mb-0.5">
            <h3 className="font-extrabold text-[13px] sm:text-sm text-[#3A2618] leading-tight truncate">
              {displayNumber}. {game.englishTitle}
            </h3>
            {game.categoryLabel && (
              <span className="px-2 py-0.5 bg-[#EFE2C6] border border-[#C9B38C] rounded-md text-[9px] sm:text-[10px] font-bold text-[#6E4927] whitespace-nowrap">
                {game.categoryLabel}
              </span>
            )}
          </div>

          <div className="text-[11px] font-bold text-[#8F4A42] mb-1 truncate w-full">
            {game.name}
          </div>

          <p className="text-[10px] sm:text-[11px] text-[#5E452C]/90 line-clamp-2 leading-snug mb-2">
            {game.description}
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActivePreviewGame(game)}
              className="px-2.5 py-1 bg-[#8F4A42] hover:bg-[#753A33] text-[#FAF4E4] border border-[#5C2A24] rounded-lg text-[10px] sm:text-[11px] font-bold shadow-[0_1.5px_0_#5C2A24] active:translate-y-0.5 transition-all flex items-center gap-1 cursor-pointer"
            >
              <Play className="w-2.5 h-2.5 fill-current" />
              <span>เล่นตัวอย่าง</span>
            </button>
            {displayNumber <= 7 ? (
              <button
                type="button"
                onClick={() => handleSelectTemplateAndGoToBuilder(game.id)}
                className="px-2.5 py-1 bg-[#EEDCBA] hover:bg-[#E0C898] border border-[#A88F68] rounded-lg text-[10px] sm:text-[11px] font-bold text-[#3A2618] shadow-[0_1px_0_#A88F68] active:translate-y-0.5 transition-all flex items-center gap-1 cursor-pointer"
              >
                <Wand2 className="w-2.5 h-2.5" />
                <span>สร้างเกมนี้</span>
              </button>
            ) : (
              <span className="px-2 py-0.5 bg-[#748F6E]/15 border border-[#748F6E]/40 rounded-md text-[9px] sm:text-[10px] font-semibold text-[#475E42] whitespace-nowrap">
                เล่นได้ทันที
              </span>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full h-full min-h-0 flex flex-col items-center justify-center font-sans overflow-hidden select-none relative bg-transparent">
      {/* Dynamic Keyframes for Storyteller Fluid Unclasp & Cover Open */}
      <style>{`
        @keyframes buttonUnclaspPop {
          0% {
            transform: scale(1) translateZ(0);
          }
          40% {
            transform: scale(1.15) translateY(-3px) translateZ(25px);
            box-shadow: 0 8px 18px rgba(0,0,0,0.5);
          }
          100% {
            transform: scale(1.02) translateY(-1px) translateZ(10px);
            opacity: 0.9;
          }
        }

        @keyframes strapUnloop {
          0% {
            transform: rotateY(0deg);
          }
          50% {
            transform: rotateY(-30deg) scaleX(1.02);
          }
          100% {
            transform: rotateY(-65deg) scaleX(0.92);
            opacity: 0.85;
          }
        }

        @keyframes tooltipFade {
          0% {
            opacity: 1;
            transform: translateY(0);
          }
          100% {
            opacity: 0;
            transform: translateY(6px);
          }
        }

        @keyframes buttonSnapIn {
          0% {
            transform: scale(1.15) translateY(-3px) translateZ(20px);
            opacity: 0.7;
          }
          70% {
            transform: scale(0.96) translateY(1px);
            opacity: 1;
          }
          100% {
            transform: scale(1) translateY(0) translateZ(0);
            opacity: 1;
          }
        }

        @keyframes strapWrapIn {
          0% {
            transform: rotateY(-65deg) scaleX(0.92);
            opacity: 0.7;
          }
          70% {
            transform: rotateY(8deg);
            opacity: 1;
          }
          100% {
            transform: rotateY(0deg) scaleX(1);
            opacity: 1;
          }
        }

        .animate-button-unclasp {
          animation: buttonUnclaspPop 0.34s cubic-bezier(0.2, 0.9, 0.3, 1) forwards !important;
        }

        .animate-strap-unloop {
          animation: strapUnloop 0.34s cubic-bezier(0.2, 0.9, 0.3, 1) forwards !important;
        }

        .animate-tooltip-fade {
          animation: tooltipFade 0.25s ease-out forwards !important;
        }

        .animate-button-snap {
          animation: buttonSnapIn 0.38s cubic-bezier(0.34, 1.56, 0.64, 1) forwards !important;
        }

        .animate-strap-wrap {
          animation: strapWrapIn 0.38s ease-out forwards !important;
        }

        @keyframes bookPageFlipNext {
          0% {
            transform: rotateY(0deg);
          }
          100% {
            transform: rotateY(-180deg);
          }
        }

        @keyframes bookPageFlipPrev {
          0% {
            transform: rotateY(0deg);
          }
          100% {
            transform: rotateY(180deg);
          }
        }

        @keyframes bookPageCreaseFade {
          0% {
            opacity: 0.08;
          }
          50% {
            opacity: 0.42;
          }
          100% {
            opacity: 0.08;
          }
        }
      `}</style>

      {/* ============================================================ */}
      {/* 1. CLOSED BOOK VIEW (ตำราเวทมนตร์โบราณสีน้ำเงินเข้มขลิบทอง) */}
      {/* ============================================================ */}
      {animPhase !== 'open' && (
        <div
          className={`my-auto flex flex-col items-center justify-center p-2 select-none ${animPhase === 'opening' || animPhase === 'closing'
            ? 'absolute inset-0 z-50 pointer-events-none'
            : 'relative z-20'
            }`}
          style={{
            perspective: '2200px'
          }}
        >
          {/* Closed Grimoire Book Container (ตามภาพหนังสือเวทมนตร์รูปที่ 2) */}
          <div
            onClick={handleOpenBook}
            className={`group relative w-[min(510px,88vw)] h-[min(640px,calc(100vh-5.5rem))] rounded-3xl border-[4.5px] border-[#4A3414] bg-[#1A2F50] shadow-2xl flex overflow-visible cursor-pointer ${animPhase === 'closed'
              ? 'transition-transform duration-300 hover:scale-[1.015] hover:shadow-[0_25px_65px_-12px_rgba(0,0,0,0.85)]'
              : ''
              }`}
            style={{
              transformStyle: 'preserve-3d',
              transformOrigin: 'left center',
              transform:
                animPhase === 'opening'
                  ? 'rotateY(-180deg) scale(0.98)'
                  : animPhase === 'closing'
                    ? 'rotateY(0deg) scale(1)'
                    : 'rotateY(0deg) scale(1)',
              transition:
                animPhase === 'opening'
                  ? 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.55s ease'
                  : animPhase === 'closing'
                    ? 'transform 0.54s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.54s ease'
                    : 'none',
              opacity: animPhase === 'opening' ? 0.05 : 1,
              pointerEvents: animPhase === 'closed' ? 'auto' : 'none',
              boxShadow: '0 0 0 3px #C49845, 0 25px 60px rgba(0,0,0,0.85)'
            }}
            title="คลิกตัวล็อกเพื่อเปิดตำรา"
          >
            {/* 4 Antique Brass Filigree Corner Brackets */}
            <GrimoireCorner position="top-left" />
            <GrimoireCorner position="top-right" />
            <GrimoireCorner position="bottom-left" />
            <GrimoireCorner position="bottom-right" />

            {/* Exposed Deckle-edged Antique Parchment Pages on Right & Bottom Edge */}
            <div className="absolute right-0 top-3 bottom-3 w-4 bg-gradient-to-r from-[#C29F62] via-[#E2C896] to-[#E4CF9F] border-l-2 border-[#4A3414] rounded-r-md pointer-events-none shadow-md" />
            <div className="absolute bottom-0 left-6 right-4 h-3.5 bg-gradient-to-b from-[#C29F62] via-[#E2C896] to-[#E4CF9F] border-t-2 border-[#4A3414] rounded-b-md pointer-events-none shadow-md" />

            {/* Antique Gold Ribbon Bookmark hanging from bottom-left corner */}
            <div className="absolute -bottom-5 left-10 w-7 h-10 bg-gradient-to-b from-[#D49339] to-[#AA6E1E] border-2 border-[#4A3414] rounded-b-sm shadow-xl z-30 pointer-events-none flex items-end justify-center">
              <div className="w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-b-[8px] border-b-[#1A2F50]" />
            </div>

            {/* Left Spine with Ribbed Leather Straps & Brass Studs */}
            <div className="absolute left-0 top-0 bottom-0 w-8 sm:w-10 bg-gradient-to-r from-[#111F36] via-[#162744] to-[#1E355B] border-r-2 border-[#543D1A] rounded-l-[1.2rem] flex flex-col justify-around py-12 z-20 pointer-events-none">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="relative w-full h-8 flex items-center justify-center">
                  <div className="w-full h-5 bg-[#14233D] border-y-2 border-[#D4A247] shadow-inner" />
                  <div className="absolute w-3.5 h-3.5 rounded-full bg-[#E5BA5A] border border-[#543D1A] shadow-md flex items-center justify-center">
                    <div className="w-1 h-1 rounded-full bg-[#FFF5BA]" />
                  </div>
                </div>
              ))}
            </div>

            {/* Main Grimoire Front Cover (Deep Midnight Blue Leather #1A2F50 with Antique Patina) */}
            <div className="relative w-full h-full bg-gradient-to-br from-[#1E375E] via-[#1A2F50] to-[#142642] rounded-[1.3rem] p-4 sm:p-6 flex flex-col items-center justify-center overflow-hidden">
              {/* Subtle Gold Distressing around cover edges */}
              <div className="absolute inset-2 border border-[#C49845]/30 rounded-2xl pointer-events-none" />
              <div className="absolute inset-4 border border-dashed border-[#F4D068]/20 rounded-xl pointer-events-none" />

              {/* Magical Ambient Star Accents */}
              <span className="absolute top-1/4 left-14 text-[#F4D068]/60 text-sm pointer-events-none">✦</span>
              <span className="absolute top-1/3 right-16 text-[#F4D068]/60 text-xs pointer-events-none">★</span>
              <span className="absolute bottom-1/4 left-16 text-[#F4D068]/60 text-xs pointer-events-none">★</span>
              <span className="absolute bottom-1/3 right-14 text-[#F4D068]/60 text-sm pointer-events-none">✦</span>

              {/* Celestial Moon & Stars Crest */}
              <BookCoverCrest title="คลังเกมเพื่อการศึกษา" className="transform scale-95 sm:scale-105 max-h-[88%] z-10" />
            </div>

            {/* Leather Strap & Antique Brass Buckle Clasp on Right Edge (Outside overflow-hidden) */}
            <div className="absolute top-1/2 -translate-y-1/2 -right-3 sm:-right-4 flex items-center z-40 select-none">
              {/* Leather Strap extending across front edge */}
              <div
                className={`w-16 sm:w-20 h-10 sm:h-12 bg-gradient-to-r from-[#172846] to-[#1F375F] border-[2.5px] border-[#D4A247] rounded-l-2xl shadow-xl flex items-center justify-start pl-2 pointer-events-none ${animPhase === 'unclasping'
                  ? 'animate-strap-unloop'
                  : animPhase === 'snapping'
                    ? 'animate-strap-wrap'
                    : ''
                  }`}
                style={{ transformOrigin: 'right center' }}
              >
                <div className="w-full h-full border-y border-dashed border-[#F4D068]/40" />
              </div>

              {/* Antique Brass Metal Buckle Clasp Button */}
              <div className="relative -ml-3 flex flex-col items-end">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenBook();
                  }}
                  className={`w-13 h-13 sm:w-15 sm:h-15 rounded-2xl bg-gradient-to-br from-[#F5D273] via-[#C9933B] to-[#7A4E15] border-[3px] border-[#4A3414] shadow-2xl flex items-center justify-center cursor-pointer relative ${animPhase === 'unclasping'
                    ? 'animate-button-unclasp'
                    : animPhase === 'snapping'
                      ? 'animate-button-snap'
                      : 'transition-transform duration-200 hover:scale-110 active:scale-95'
                    }`}
                  style={{
                    boxShadow: '0 6px 0 #3A250B, 0 12px 25px rgba(0,0,0,0.65)'
                  }}
                  aria-label="คลิกตัวล็อกเพื่อเปิดตำรา"
                >
                  {/* Inner Antique Latch Ring Plate */}
                  <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl border-2 border-[#543D1A] bg-[#B5822E] flex items-center justify-center shadow-inner relative overflow-hidden">
                    <div className="absolute inset-1 border border-[#F4D068]/60 rounded-lg pointer-events-none" />
                    <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 border-[#4A3414] bg-[#543B14] flex items-center justify-center shadow-inner">
                      <div className="w-1.5 h-2 bg-[#2B1B06] rounded-t-full shadow-inner" />
                    </div>
                  </div>
                </button>

                {/* Tooltip Badge - positioned safely extending inward to the left, NEVER clipped */}
                <div
                  className={`absolute top-full mt-2.5 right-0 px-3 py-1 bg-[#F8F0DC] border-2 border-[#543D1A] rounded-full shadow-[0_2.5px_0_#543D1A] whitespace-nowrap text-xs font-extrabold text-[#38250C] tracking-tight pointer-events-none z-30 ${animPhase === 'unclasping' || animPhase === 'opening'
                    ? 'animate-tooltip-fade'
                    : 'hover:translate-y-0.5 transition-transform'
                    }`}
                >
                  คลิกตัวล็อกเพื่อเปิดตำรา
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 2. OPEN BOOK VIEW (สมุดเปิด 2 หน้า สีกระดาษสีน้ำตาลตามหนังสือตัวอย่าง) */}
      {/* ============================================================ */}
      {(isOpen || animPhase === 'opening' || animPhase === 'closing') && (
        <div
          className={`relative w-full max-w-[min(1180px,calc(100vw-11rem))] h-full max-h-[calc(100vh-2.4rem)] flex flex-col items-center justify-center min-h-0 ${animPhase === 'opening'
            ? 'animate-in fade-in zoom-in-95 duration-500'
            : animPhase === 'closing'
              ? 'transition-all duration-500 scale-95 opacity-50'
              : ''
            }`}
        >

          {/* Main Book Shell (Field Journal Rich Leather Cover with Stitched Trim) */}
          <div className="relative w-full h-full max-h-full rounded-[1.4rem] border-[3px] border-[#2C1A0E] bg-gradient-to-br from-[#5A3D28] via-[#472F1E] to-[#362215] p-2.5 sm:p-3.5 shadow-[0_28px_65px_rgba(0,0,0,0.75)] flex flex-col min-h-0">
            {/* Subtle Leather Stitching Inside Cover Edge */}
            <div className="pointer-events-none absolute inset-1.5 rounded-[1.1rem] border border-dashed border-[#A68362]/30 z-0" />

            {/* Left-Side Colorful Stitched Index Tabs (Field Journal Style) */}
            <div className="hidden md:flex absolute right-[calc(100%-3px)] top-6 sm:top-8 flex-col items-end gap-2 z-40">
              {/* Top Linen Journal Badge Tab */}
              <div className="px-3.5 py-2 rounded-l-xl border-2 border-r-0 border-[#5E4225] bg-[#E8D8B8] text-[#3A2618] shadow-[-3px_3px_6px_rgba(0,0,0,0.35)] text-right">
                <div className="text-[11px] font-extrabold tracking-wide leading-tight">FIELD JOURNAL</div>
                <div className="text-[9px] font-bold text-[#7A5433]">คลังเกมการศึกษา</div>
              </div>

              {/* Tab 1: สารบัญ & เกม 1-3 (Dusty Rose) */}
              <button
                type="button"
                onClick={() => handleFlipToSpread(1)}
                className={`px-3.5 py-1.5 rounded-l-xl border-2 border-r-0 border-[#3A2218] text-xs font-extrabold shadow-[-3px_3px_5px_rgba(0,0,0,0.3)] transition-all cursor-pointer whitespace-nowrap ${currentSpread === 1
                    ? 'bg-[#C47D75] text-[#FFF9EE] -translate-x-1.5 pr-4'
                    : 'bg-[#A6655E] text-[#F5E6DF] hover:bg-[#C47D75]'
                  }`}
              >
                สารบัญ • เกม 1–3
              </button>

              {/* Tab 2: เกม 4-7 (Slate Blue) */}
              <button
                type="button"
                onClick={() => handleFlipToSpread(2)}
                className={`px-3.5 py-1.5 rounded-l-xl border-2 border-r-0 border-[#283847] text-xs font-extrabold shadow-[-3px_3px_5px_rgba(0,0,0,0.3)] transition-all cursor-pointer whitespace-nowrap ${currentSpread === 2
                    ? 'bg-[#6D89A3] text-[#FFF9EE] -translate-x-1.5 pr-4'
                    : 'bg-[#56708A] text-[#E6EEF5] hover:bg-[#6D89A3]'
                  }`}
              >
                เกม 4–7
              </button>

              {/* Tab 3: เกม 8-11 (Sage Green) */}
              <button
                type="button"
                onClick={() => handleFlipToSpread(3)}
                className={`px-3.5 py-1.5 rounded-l-xl border-2 border-r-0 border-[#2E3F2B] text-xs font-extrabold shadow-[-3px_3px_5px_rgba(0,0,0,0.3)] transition-all cursor-pointer whitespace-nowrap ${currentSpread === 3
                    ? 'bg-[#748F6E] text-[#FFF9EE] -translate-x-1.5 pr-4'
                    : 'bg-[#5A7355] text-[#EAF2E8] hover:bg-[#748F6E]'
                  }`}
              >
                เกม 8–11
              </button>

              {/* Tab 4: ปิดสมุด (Muted Plum/Burgundy) */}
              <button
                type="button"
                onClick={handleCloseBook}
                className="px-3.5 py-1.5 rounded-l-xl border-2 border-r-0 border-[#3B1D22] text-xs font-extrabold bg-[#7D4B53] text-[#FFF4DE] hover:bg-[#945A63] shadow-[-3px_3px_5px_rgba(0,0,0,0.3)] transition-all cursor-pointer whitespace-nowrap mt-1"
                title="พับปิดสมุดกลับสู่หน้าปก"
              >
                ปิดสมุด
              </button>
            </div>

            {/* Signmaiden-Style Tucked Folded Map/Sheet Peeking Out Naturally from Top-Right Page Edge */}
            {builderPaperPhase === 'folded' && (
              <button
                type="button"
                onClick={() => handleFlipToSpread(4)}
                className="hidden md:flex group absolute left-[calc(100%-22px)] top-10 sm:top-12 w-20 h-20 rounded-r-xl border-2 border-l-0 border-[#8C7351] bg-gradient-to-br from-[#F7EDD4] via-[#EBD9B2] to-[#D8BF8A] shadow-[4px_6px_14px_rgba(0,0,0,0.42)] flex-col items-center justify-center pl-4 pr-2 py-1.5 rotate-6 hover:rotate-2 hover:translate-x-2.5 transition-all duration-300 z-[5] cursor-pointer"
                title="ดึงแผ่นกระดาษพับออกมาเพื่อเปิดหน้าสร้างเกม"
              >
                {/* Folded paper crease & inner shadow */}
                <div className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-[#5E4225]/35 to-transparent" />
                <div className="pointer-events-none absolute inset-x-2 top-1/2 h-px bg-[#8C6A3E]/35 -rotate-6" />
                <div className="w-6 h-6 rounded-full bg-[#8F4A42] border border-[#5C2A24] flex items-center justify-center mb-1 shadow-xs group-hover:scale-110 transition-transform">
                  <Wand2 className="w-3 h-3 text-[#FCE29B]" />
                </div>
                <span className="text-[10px] font-extrabold text-[#3A2618] leading-tight">
                  สร้างเกม
                </span>
              </button>
            )}

            {/* Unclipped 3D Page-Turn Layer (outside overflow-hidden so 3D rotation never flattens or clips) */}
            {pageFlipDir && (
              <div
                className="hidden md:block absolute inset-2 sm:inset-3 md:inset-3.5 z-40 pointer-events-none"
                style={{ perspective: '2400px' }}
              >
                {pageFlipDir === 'next' && (
                  <div
                    className="absolute top-0 bottom-0 right-0 w-1/2"
                    style={{
                      transformOrigin: 'left center',
                      transformStyle: 'preserve-3d',
                      willChange: 'transform',
                      animation: 'bookPageFlipNext 0.56s cubic-bezier(0.45, 0.05, 0.55, 0.95) forwards'
                    }}
                  >
                    <div
                      className="absolute inset-0 rounded-r-2xl border-l border-[#5E4225]/40 overflow-hidden"
                      style={{
                        ...parchmentPaperStyle,
                        backfaceVisibility: 'hidden',
                        boxShadow: '-8px 4px 24px rgba(24, 14, 4, 0.35)'
                      }}
                    >
                      <div
                        className="absolute inset-0 bg-gradient-to-r from-[#38250C]/30 via-transparent to-transparent"
                        style={{ animation: 'bookPageCreaseFade 0.56s ease-in-out forwards' }}
                      />
                    </div>
                    <div
                      className="absolute inset-0 rounded-l-2xl border-r border-[#5E4225]/40 overflow-hidden"
                      style={{
                        ...parchmentPaperStyle,
                        backfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)',
                        boxShadow: '8px 4px 24px rgba(24, 14, 4, 0.35)'
                      }}
                    >
                      <div
                        className="absolute inset-0 bg-gradient-to-l from-[#38250C]/30 via-transparent to-transparent"
                        style={{ animation: 'bookPageCreaseFade 0.56s ease-in-out forwards' }}
                      />
                    </div>
                  </div>
                )}

                {pageFlipDir === 'prev' && (
                  <div
                    className="absolute top-0 bottom-0 left-0 w-1/2"
                    style={{
                      transformOrigin: 'right center',
                      transformStyle: 'preserve-3d',
                      willChange: 'transform',
                      animation: 'bookPageFlipPrev 0.56s cubic-bezier(0.45, 0.05, 0.55, 0.95) forwards'
                    }}
                  >
                    <div
                      className="absolute inset-0 rounded-l-2xl border-r border-[#5E4225]/40 overflow-hidden"
                      style={{
                        ...parchmentPaperStyle,
                        backfaceVisibility: 'hidden',
                        boxShadow: '8px 4px 24px rgba(24, 14, 4, 0.35)'
                      }}
                    >
                      <div
                        className="absolute inset-0 bg-gradient-to-l from-[#38250C]/30 via-transparent to-transparent"
                        style={{ animation: 'bookPageCreaseFade 0.56s ease-in-out forwards' }}
                      />
                    </div>
                    <div
                      className="absolute inset-0 rounded-r-2xl border-l border-[#5E4225]/40 overflow-hidden"
                      style={{
                        ...parchmentPaperStyle,
                        backfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)',
                        boxShadow: '-8px 4px 24px rgba(24, 14, 4, 0.35)'
                      }}
                    >
                      <div
                        className="absolute inset-0 bg-gradient-to-r from-[#38250C]/30 via-transparent to-transparent"
                        style={{ animation: 'bookPageCreaseFade 0.56s ease-in-out forwards' }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Dual Pages Container (Field Journal Open Spread with Layered Page Edges) */}
            <div
              className="relative z-10 w-full h-full min-h-0 flex-1 grid grid-cols-1 md:grid-cols-2 rounded-xl border-2 border-[#6E5338] overflow-hidden shadow-[0_4px_16px_rgba(0,0,0,0.45)] bg-[#F3E9D2]"
            >
              {/* Layered Paper Stack Edge Effect (Left & Right) */}
              <div
                className="hidden md:block pointer-events-none absolute inset-y-0 left-0 w-2.5 z-30 opacity-85"
                style={{
                  backgroundImage: 'repeating-linear-gradient(90deg, #C7B38E 0px, #EDE0C4 1.5px, #B09B76 2.5px)',
                }}
              />
              <div
                className="hidden md:block pointer-events-none absolute inset-y-0 right-0 w-2.5 z-30 opacity-85"
                style={{
                  backgroundImage: 'repeating-linear-gradient(90deg, #B09B76 0px, #EDE0C4 1.5px, #C7B38E 2.5px)',
                }}
              />

              {/* Sewn Center Spine Gutter & Burgundy Ribbon Bookmark (Desktop only) */}
              <div className="hidden md:flex absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-8 sm:w-9 bg-gradient-to-r from-transparent via-[#4A321F]/25 to-transparent flex-col items-center z-30 pointer-events-none">
                {/* Center sewn crease */}
                <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-[#4A321F]/40" />
                {/* Vertical Burgundy Ribbon Bookmark */}
                <div
                  className="w-2.5 h-[88%] bg-gradient-to-b from-[#8F4A42] via-[#7A3B34] to-[#632D27] shadow-[1px_2px_6px_rgba(0,0,0,0.35)]"
                  style={{
                    clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 94%, 0 100%)',
                  }}
                />
              </div>

              {/* ============================================================ */}
              {/* SPREAD 1: PAGES 1 & 2 (รูปที่ 2: สารบัญ & เกมที่ 1-3) */}
              {/* ============================================================ */}
              {currentSpread === 1 && (
                <>
                  {/* --- LEFT PAGE (หน้า 1 • สารบัญ) --- */}
                  <div
                    style={parchmentPaperStyle}
                    onClick={(e) => handlePageClick(e, 'prev')}
                    className="relative p-4 sm:p-5 flex flex-col justify-between h-full min-h-0 border-b md:border-b-0 overflow-hidden cursor-pointer select-none"
                  >
                    <VintagePageBorder side="left" />
                    <div className="relative z-10 flex-1 min-h-0 flex flex-col overflow-hidden">
                      <div className="px-3 sm:px-5 pt-2 sm:pt-3 pb-2.5 flex items-center justify-between shrink-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[#748F6E] text-sm">❦</span>
                          <h2 className="font-extrabold text-lg sm:text-xl text-[#3A2618] tracking-tight">
                            สารบัญสมุดเกม
                          </h2>
                          <span className="text-[#748F6E] text-sm scale-x-[-1]">❦</span>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#C47D75]/20 border border-[#C47D75]/45 text-[10px] sm:text-xs font-bold text-[#7A3B34]">
                          {orderedGames.length} เกม &amp; สร้างเกม
                        </span>
                      </div>

                      <div className="flex-1 min-h-0 flex flex-col justify-start px-3 sm:px-5 py-0.5 space-y-1 sm:space-y-1.5 overflow-y-auto">
                        {/* กลุ่ม 1: เกมการศึกษาพิเศษ (เกมที่ 1–7) */}
                        {orderedGames.slice(0, 7).map((game, idx) => {
                          const targetPage = idx < 3 ? 2 : idx < 6 ? 3 : 4;
                          const targetSpread = idx < 3 ? 1 : 2;
                          return (
                            <button
                              key={game.id}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (targetSpread !== currentSpread) handleFlipToSpread(targetSpread);
                              }}
                              className="group w-full flex items-baseline gap-2 text-left px-1.5 py-0.5 rounded-md hover:bg-[#5E4225]/10 transition-colors cursor-pointer"
                              title={`เปิดไปหน้า ${targetPage}: ${game.name}`}
                            >
                              <span className="font-bold text-xs sm:text-[13px] text-[#38250C] group-hover:text-[#1D3759] truncate">
                                {idx + 1}. {game.englishTitle}
                                <span className="hidden sm:inline text-[11px] font-medium text-[#7A4E15]/85 ml-1.5">
                                  ({game.name})
                                </span>
                              </span>
                              <span className="flex-1 border-b-2 border-dotted border-[#8C6A3E]/45 mb-1 min-w-[16px]" />
                              <span className="font-extrabold text-xs sm:text-[14px] text-[#C2412D] group-hover:scale-110 transition-transform tabular-nums shrink-0">
                                {targetPage}
                              </span>
                            </button>
                          );
                        })}

                        {/* กลุ่ม 2: แยกตั้งแต่เกมที่ 8 เป็นต้นไป (เกมที่ 8–11) */}
                        <div className="pt-1.5 mt-0.5 border-t border-dashed border-[#8C6A3E]/40 space-y-1 sm:space-y-1.5">
                          <div className="px-1.5 flex items-center justify-between text-[10px] font-extrabold text-[#8C2418] tracking-wide">
                            <span>เกมอื่นๆ / ทั่วไป</span>
                            <span className="text-[9px] text-[#7A4E15]/80 font-normal">หน้า 5–6</span>
                          </div>
                          {orderedGames.slice(7).map((game, idx) => {
                            const actualIdx = idx + 7;
                            const targetPage = actualIdx < 10 ? 5 : 6;
                            return (
                              <button
                                key={game.id}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleFlipToSpread(3);
                                }}
                                className="group w-full flex items-baseline gap-2 text-left px-1.5 py-0.5 rounded-md hover:bg-[#5E4225]/10 transition-colors cursor-pointer"
                                title={`เปิดไปหน้า ${targetPage}: ${game.englishTitle}`}
                              >
                                <span className="font-bold text-xs sm:text-[13px] text-[#38250C] group-hover:text-[#1D3759] truncate">
                                  {actualIdx + 1}. {game.englishTitle}
                                  <span className="hidden sm:inline text-[11px] font-medium text-[#7A4E15]/85 ml-1.5">
                                    ({game.name})
                                  </span>
                                </span>
                                <span className="flex-1 border-b-2 border-dotted border-[#8C6A3E]/45 mb-1 min-w-[16px]" />
                                <span className="font-extrabold text-xs sm:text-[14px] text-[#C2412D] group-hover:scale-110 transition-transform tabular-nums shrink-0">
                                  {targetPage}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        <div className="pt-1.5 mt-1 border-t border-dashed border-[#8C6A3E]/40">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleFlipToSpread(4);
                            }}
                            className="group w-full flex items-center gap-2 text-left px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-[#DCA446]/25 via-[#F4D068]/20 to-[#DCA446]/15 hover:from-[#DCA446]/40 hover:to-[#F4D068]/30 border border-[#8C6219]/45 shadow-[0_1.5px_0_rgba(94,66,37,0.18)] transition-all cursor-pointer"
                            title="เปิดไปหน้าสร้างเกม (หน้า 7-8)"
                          >
                            <Wand2 className="w-3.5 h-3.5 text-[#8C2418] shrink-0 group-hover:rotate-12 transition-transform" />
                            <span className="font-extrabold text-xs sm:text-[14px] text-[#8C2418] truncate">
                              Game Builder
                              <span className="text-[11px] sm:text-xs font-bold text-[#5C3A16] ml-1.5">
                                (สร้างเกมของคุณ)
                              </span>
                            </span>
                            <span className="flex-1 border-b-2 border-dotted border-[#8C2418]/40 min-w-[16px]" />
                            <span className="px-2 py-0.5 rounded-md bg-[#8C2418] text-[#FFF7E8] font-extrabold text-xs tabular-nums shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                              7
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="relative z-10 pt-1.5 border-t border-[#7A2E1D]/25 flex items-center justify-between shrink-0">
                      <button
                        type="button"
                        onClick={handleCloseBook}
                        className="px-3 py-1 bg-[#EBD9B2] hover:bg-[#DCA446] border-2 border-[#5E4225] rounded-lg text-[11px] sm:text-xs font-extrabold text-[#38250C] shadow-[0_1.5px_0_#5E4225] active:translate-y-0.5 transition-all flex items-center gap-1 cursor-pointer"

                      >
                        <ChevronLeft className="w-3 h-3" />
                        <span>ปิดสมุด</span>
                      </button>
                      <span className="font-extrabold text-xs text-[#38250C]">
                        หน้า 1 / 8
                      </span>
                    </div>
                  </div>

                  {/* --- RIGHT PAGE (หน้า 2 • เกมที่ 1-3) --- */}
                  <div
                    style={parchmentPaperStyle}
                    onClick={(e) => handlePageClick(e, 'next')}
                    className="relative p-4 sm:p-5 flex flex-col justify-between h-full min-h-0 overflow-hidden cursor-pointer select-none"
                  >
                    <VintagePageBorder side="right" />
                    <div className="relative z-10 flex-1 min-h-0 flex flex-col overflow-hidden">
                      <div className="px-2 pb-1.5 border-b border-[#7A2E1D]/30 flex items-baseline justify-between shrink-0">
                        <span className="font-extrabold text-[#8C2418] text-sm sm:text-base tracking-tight">
                          หน้า 2
                        </span>
                        <span className="text-[11px] font-bold text-[#7A4E15] italic">
                          คลิกหน้ากระดาษเพื่อไปต่อ
                        </span>
                      </div>

                      <div className="flex-1 min-h-0 flex flex-col justify-evenly py-1 overflow-y-auto">
                        {orderedGames.slice(0, 3).map((game, idx) =>
                          renderStorybookGameItem(game, idx + 1, idx)
                        )}
                      </div>
                    </div>

                    <div className="relative z-10 pt-1.5 border-t border-[#7A2E1D]/25 flex items-center justify-between shrink-0">
                      <span className="font-extrabold text-xs text-[#38250C]">
                        หน้า 2 / 8
                      </span>
                      <button
                        type="button"
                        onClick={() => handleFlipToSpread(2)}
                        className="px-3 py-1 bg-[#DCA446] hover:bg-[#E5BA5A] border-2 border-[#5E4225] rounded-lg text-[11px] sm:text-xs font-extrabold text-[#2E1C08] shadow-[0_1.5px_0_#5E4225] active:translate-y-0.5 transition-all flex items-center gap-1 cursor-pointer"

                      >
                        <span>หน้าถัดไป</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* ============================================================ */}
              {/* SPREAD 2: PAGES 3 & 4 (รูปที่ 3: เกมที่ 4-7) */}
              {/* ============================================================ */}
              {currentSpread === 2 && (
                <>
                  {/* --- LEFT PAGE (หน้า 3 • เกมที่ 4-6) --- */}
                  <div
                    style={parchmentPaperStyle}
                    onClick={(e) => handlePageClick(e, 'prev')}
                    className="relative p-4 sm:p-5 flex flex-col justify-between h-full min-h-0 border-b md:border-b-0 overflow-hidden cursor-pointer select-none"
                  >
                    <VintagePageBorder side="left" />
                    <div className="relative z-10 flex-1 min-h-0 flex flex-col overflow-hidden">
                      <div className="px-2 pb-1.5 border-b border-[#7A2E1D]/30 flex items-baseline justify-between shrink-0">
                        <span className="font-extrabold text-[#8C2418] text-sm sm:text-base tracking-tight">
                          หน้า 3
                        </span>
                        <span className="text-[11px] font-bold text-[#7A4E15] italic">
                          คลิกหน้ากระดาษเพื่อย้อนกลับ
                        </span>
                      </div>

                      <div className="flex-1 min-h-0 flex flex-col justify-evenly py-1 overflow-y-auto">
                        {orderedGames.slice(3, 6).map((game, idx) =>
                          renderStorybookGameItem(game, idx + 4, idx)
                        )}
                      </div>
                    </div>

                    <div className="relative z-10 pt-1.5 border-t border-[#7A2E1D]/25 flex items-center justify-between shrink-0">
                      <button
                        type="button"
                        onClick={() => handleFlipToSpread(1)}
                        className="px-3 py-1 bg-[#EBD9B2] hover:bg-[#DCA446] border-2 border-[#5E4225] rounded-lg text-[11px] sm:text-xs font-bold text-[#38250C] shadow-[0_1.5px_0_#5E4225] active:translate-y-0.5 transition-all flex items-center gap-1 cursor-pointer"

                      >
                        <ChevronLeft className="w-3 h-3" />
                        <span>หน้าก่อนหน้า</span>
                      </button>
                      <span className="font-extrabold text-xs text-[#38250C]">
                        หน้า 3 / 8
                      </span>
                    </div>
                  </div>

                  {/* --- RIGHT PAGE (หน้า 4 • เกมที่ 7) --- */}
                  <div
                    style={parchmentPaperStyle}
                    onClick={(e) => handlePageClick(e, 'next')}
                    className="relative p-4 sm:p-5 flex flex-col justify-between h-full min-h-0 overflow-hidden cursor-pointer select-none"
                  >
                    <VintagePageBorder side="right" />
                    <div className="relative z-10 flex-1 min-h-0 flex flex-col overflow-hidden">
                      <div className="px-2 pb-1.5 border-b border-[#7A2E1D]/30 flex items-baseline justify-between shrink-0">
                        <span className="font-extrabold text-[#8C2418] text-sm sm:text-base tracking-tight">
                          หน้า 4
                        </span>
                        <span className="text-[11px] font-bold text-[#7A4E15] italic">
                          คลิกหน้ากระดาษเพื่อไปต่อ
                        </span>
                      </div>

                      <div className="flex-1 min-h-0 flex flex-col justify-between py-1 overflow-y-auto">
                        {/* เกมที่ 7 */}
                        <div className="shrink-0">
                          {orderedGames.slice(6, 7).map((game, idx) =>
                            renderStorybookGameItem(game, idx + 7, idx, 1)
                          )}
                        </div>

                        {/* การ์ดเชิญชวนไปหน้าสร้างเกม */}
                        <div className="flex-1 min-h-0 flex flex-col items-center justify-center text-center p-3 sm:p-4 bg-[#8C2418]/5 border border-dashed border-[#7A2E1D]/35 rounded-xl my-2">
                          <div className="relative flex items-center justify-center mb-2">
                            <div className="w-12 h-12 rounded-full bg-[#9E2A2B]/85 border-2 border-[#5C1A1B]/50 shadow-inner flex items-center justify-center">
                              <Wand2 className="w-6 h-6 text-[#FFF7E8]" />
                            </div>
                            <div className="absolute w-16 h-16 rounded-full border border-dashed border-[#7A2E1D]/50 pointer-events-none" />
                          </div>

                          <h3 className="font-extrabold text-sm sm:text-base text-[#8C2418] mb-1">
                            สร้างเกมการเรียนรู้เฉพาะบุคคล
                          </h3>
                          <p className="text-[11px] sm:text-xs text-[#4A3216] max-w-xs leading-relaxed mb-3">
                            นำเนื้อหาบทเรียนจากลิงก์ OKRP, PDF หรือวิดีโอ มาสร้างชุดคำถามและประกอบเป็นเกม HTML เฉพาะกลุ่มได้ทันที
                          </p>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleFlipToSpread(4);
                            }}
                            className="px-3.5 py-1.5 bg-[#8C2418] hover:bg-[#701B11] text-[#FFF7E8] border-2 border-[#4A140E] rounded-xl text-xs font-extrabold shadow-[0_2px_0_#4A140E] active:translate-y-0.5 transition-all flex items-center gap-1.5 cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-[#F5D273]" />
                            <span>เปิดหน้าสร้างเกม (หน้า 7–8)</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="relative z-10 pt-1.5 border-t border-[#7A2E1D]/25 flex items-center justify-between shrink-0">
                      <span className="font-extrabold text-xs text-[#38250C]">
                        หน้า 4 / 8
                      </span>
                      <button
                        type="button"
                        onClick={() => handleFlipToSpread(3)}
                        className="px-3 py-1 bg-[#DCA446] hover:bg-[#E5BA5A] border-2 border-[#5E4225] rounded-lg text-[11px] sm:text-xs font-extrabold text-[#2E1C08] shadow-[0_1.5px_0_#5E4225] active:translate-y-0.5 transition-all flex items-center gap-1 cursor-pointer"

                      >
                        <span>หน้าถัดไป</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* ============================================================ */}
              {/* SPREAD 3: PAGES 5 & 6 (เกมที่ 8-10 & เตรียมพร้อมสร้างเกม) */}
              {/* ============================================================ */}
              {currentSpread === 3 && (
                <>
                  {/* --- LEFT PAGE (หน้า 5 • เกมที่ 8-10) --- */}
                  <div
                    style={parchmentPaperStyle}
                    onClick={(e) => handlePageClick(e, 'prev')}
                    className="relative p-4 sm:p-5 flex flex-col justify-between h-full min-h-0 border-b md:border-b-0 overflow-hidden cursor-pointer select-none"
                  >
                    <VintagePageBorder side="left" />
                    <div className="relative z-10 flex-1 min-h-0 flex flex-col overflow-hidden">
                      <div className="px-2 pb-1.5 border-b border-[#7A2E1D]/30 flex items-baseline justify-between shrink-0">
                        <span className="font-extrabold text-[#8C2418] text-sm sm:text-base tracking-tight">
                          หน้า 5
                        </span>
                        <span className="text-[11px] font-bold text-[#7A4E15] italic">
                          คลิกหน้ากระดาษเพื่อย้อนกลับ
                        </span>
                      </div>

                      <div className="flex-1 min-h-0 flex flex-col justify-evenly py-1 overflow-y-auto">
                        {orderedGames.slice(7, 10).map((game, idx) =>
                          renderStorybookGameItem(game, idx + 8, idx, 3)
                        )}
                      </div>
                    </div>

                    <div className="relative z-10 pt-1.5 border-t border-[#7A2E1D]/25 flex items-center justify-between shrink-0">
                      <button
                        type="button"
                        onClick={() => handleFlipToSpread(2)}
                        className="px-3 py-1 bg-[#EBD9B2] hover:bg-[#DCA446] border-2 border-[#5E4225] rounded-lg text-[11px] sm:text-xs font-bold text-[#38250C] shadow-[0_1.5px_0_#5E4225] active:translate-y-0.5 transition-all flex items-center gap-1 cursor-pointer"

                      >
                        <ChevronLeft className="w-3 h-3" />
                        <span>หน้าก่อนหน้า</span>
                      </button>
                      <span className="font-extrabold text-xs text-[#38250C]">
                        หน้า 5 / 8
                      </span>
                    </div>
                  </div>

                  {/* --- RIGHT PAGE (หน้า 6 • เกมที่ 11 & เตรียมพร้อมสร้างเกม) --- */}
                  <div
                    style={parchmentPaperStyle}
                    onClick={(e) => handlePageClick(e, 'next')}
                    className="relative p-4 sm:p-5 flex flex-col justify-between h-full min-h-0 overflow-hidden cursor-pointer select-none"
                  >
                    <VintagePageBorder side="right" />
                    <div className="relative z-10 flex-1 min-h-0 flex flex-col overflow-hidden">
                      <div className="px-2 pb-1.5 border-b border-[#7A2E1D]/30 flex items-baseline justify-between shrink-0">
                        <span className="font-extrabold text-[#8C2418] text-sm sm:text-base tracking-tight">
                          หน้า 6
                        </span>
                        <span className="text-[11px] font-bold text-[#7A4E15] italic">
                          คลิกหน้ากระดาษเพื่อไปต่อ
                        </span>
                      </div>

                      {/* เกมที่ 11 */}
                      <div className="py-2 shrink-0">
                        {orderedGames.slice(10, 11).map((game, idx) =>
                          renderStorybookGameItem(game, 11, idx, 1)
                        )}
                      </div>

                      {/* การ์ดเชิญชวนไปหน้าสร้างเกม */}
                      <div className="flex-1 min-h-0 flex flex-col items-center justify-center text-center p-3 sm:p-4 bg-[#8C2418]/5 border border-dashed border-[#7A2E1D]/35 rounded-xl my-1">
                        <div className="relative flex items-center justify-center mb-2">
                          <div className="w-12 h-12 rounded-full bg-[#9E2A2B]/85 border-2 border-[#5C1A1B]/50 shadow-inner flex items-center justify-center">
                            <Wand2 className="w-6 h-6 text-[#FFF7E8]" />
                          </div>
                          <div className="absolute w-16 h-16 rounded-full border border-dashed border-[#7A2E1D]/50 pointer-events-none" />
                        </div>

                        <h3 className="font-extrabold text-sm sm:text-base text-[#8C2418] mb-1">
                          สร้างเกมการเรียนรู้เฉพาะบุคคล
                        </h3>
                        <p className="text-[11px] sm:text-xs text-[#4A3216] max-w-xs leading-relaxed mb-3">
                          นำเนื้อหาบทเรียนจากลิงก์ OKRP, PDF หรือวิดีโอ มาสร้างชุดคำถามและประกอบเป็นเกม HTML เฉพาะกลุ่มได้ทันที
                        </p>

                        <button
                          type="button"
                          onClick={() => handleFlipToSpread(4)}
                          className="px-3.5 py-1.5 bg-[#8C2418] hover:bg-[#701B11] text-[#FFF7E8] border-2 border-[#4A140E] rounded-xl text-xs font-extrabold shadow-[0_2px_0_#4A140E] active:translate-y-0.5 transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-[#F5D273]" />
                          <span>เปิดหน้าสร้างเกม (หน้า 7–8)</span>
                        </button>
                      </div>
                    </div>

                    <div className="relative z-10 pt-1.5 border-t border-[#7A2E1D]/25 flex items-center justify-between shrink-0">
                      <span className="font-extrabold text-xs text-[#38250C]">
                        หน้า 6 / 8
                      </span>
                      <button
                        type="button"
                        onClick={() => handleFlipToSpread(4)}
                        className="px-3 py-1 bg-[#DCA446] hover:bg-[#E5BA5A] border-2 border-[#5E4225] rounded-lg text-[11px] sm:text-xs font-extrabold text-[#2E1C08] shadow-[0_1.5px_0_#5E4225] active:translate-y-0.5 transition-all flex items-center gap-1 cursor-pointer"

                      >
                        <span>หน้าสร้างเกม</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* ============================================================ */}
              {/* SPREAD 4: PAGES 7 & 8 (แผ่นกระดาษพับที่สอดไว้ในหนังสือ) */}
              {/* ============================================================ */}
              {currentSpread === 4 && (
                <>
                  {/* --- LEFT PAGE (หน้า 7 • หน้ากระดาษฝั่งซ้าย) --- */}
                  <div
                    style={parchmentPaperStyle}
                    onClick={(e) => handlePageClick(e, 'prev')}
                    className="relative p-4 sm:p-5 flex flex-col justify-between h-full min-h-0 border-b md:border-b-0 overflow-hidden cursor-pointer select-none"
                  >
                    <VintagePageBorder side="left" />
                    <div className="relative z-10 flex-1 min-h-0 flex flex-col justify-center items-center text-center px-4 opacity-40 pointer-events-none">
                      <BookOpen className="w-12 h-12 text-[#8C6A3E] mb-2" />
                      <span className="text-xs font-bold text-[#7A4E15] italic">
                        คลิกหน้ากระดาษเพื่อย้อนกลับ
                      </span>
                    </div>

                    <div className="relative z-10 pt-1.5 border-t border-[#7A2E1D]/25 flex items-center justify-between shrink-0 bg-transparent">
                      <button
                        type="button"
                        onClick={() => handleFlipToSpread(3)}
                        className="px-3 py-1 bg-[#EBD9B2] hover:bg-[#DCA446] border-2 border-[#5E4225] rounded-lg text-[11px] sm:text-xs font-bold text-[#38250C] shadow-[0_1.5px_0_#5E4225] active:translate-y-0.5 transition-all flex items-center gap-1 cursor-pointer"
                      >
                        <ChevronLeft className="w-3 h-3" />
                        <span>หน้าก่อนหน้า</span>
                      </button>
                      <span className="font-extrabold text-xs text-[#38250C]">
                        หน้า 7 / 8
                      </span>
                    </div>
                  </div>

                  {/* --- RIGHT PAGE (หน้า 8 • แผ่นกระดาษที่ถูกพับสอดไว้) --- */}
                  <div
                    style={parchmentPaperStyle}
                    className="relative p-4 sm:p-5 flex flex-col justify-between h-full min-h-0 overflow-hidden select-none"
                  >
                    <VintagePageBorder side="right" />
                    <div className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-center p-3 sm:p-5">
                      {/* Tactile Folded Parchment Packet */}
                      <div
                        onClick={unfoldBuilderPaper}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            unfoldBuilderPaper();
                          }
                        }}
                        className="group relative w-full max-w-[300px] aspect-[4/5] bg-gradient-to-br from-[#FBF2DC] via-[#F2E0B6] to-[#E5CB94] border-[3px] border-[#6E4927] rounded-2xl shadow-[0_14px_28px_rgba(46,28,8,0.32),inset_0_2px_0_rgba(255,255,255,0.6)] p-5 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_20px_36px_rgba(46,28,8,0.4)]"
                        title="คลิกเพื่อคลี่แผ่นกระดาษออกเต็มจอ"
                      >
                        {/* 4-Panel Accordion Fold Stacked Edge Illusion */}
                        <div className="absolute top-3 bottom-3 -right-2 w-3 bg-[#E3C78F] border-2 border-l-0 border-[#6E4927] rounded-r-xl -z-10" />
                        <div className="absolute top-5 bottom-5 -right-3.5 w-3 bg-[#D4B377] border-2 border-l-0 border-[#6E4927] rounded-r-xl -z-20" />
                        <div className="absolute -top-1.5 left-3 right-3 h-3 bg-[#E3C78F] border-2 border-b-0 border-[#6E4927] rounded-t-xl -z-10" />
                        {/* Horizontal & vertical paper fold crease lines */}
                        <div className="pointer-events-none absolute inset-x-0 top-1/2 h-[1.5px] bg-gradient-to-r from-transparent via-[#7A4E15]/30 to-transparent" />
                        <div className="pointer-events-none absolute inset-y-0 left-1/2 w-[1.5px] bg-gradient-to-b from-transparent via-[#7A4E15]/25 to-transparent" />
                        {/* Dashed inner stitching */}
                        <div className="pointer-events-none absolute inset-3 rounded-xl border border-dashed border-[#8C6A3E]/50" />

                        {/* Crimson Wax Seal with Classic Book Crest */}
                        <div className="relative mb-4">
                          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#A62D24] to-[#6E1710] border-2 border-[#4A140E] shadow-[0_4px_10px_rgba(74,20,14,0.45),inset_0_2px_3px_rgba(255,220,180,0.35)] flex items-center justify-center group-hover:scale-110 transition-transform">
                            <BookOpen className="w-7 h-7 text-[#FCE29B]" />
                          </div>
                        </div>

                        <h4 className="font-extrabold text-base sm:text-lg text-[#38250C] mb-1.5">
                          แผ่นงานสร้างเกม
                        </h4>
                        <p className="text-[11px] sm:text-xs text-[#5E3E1C] leading-relaxed mb-4 px-2">
                          เปิดออกเพื่อสร้างและปรับแต่งเกม
                        </p>

                        <span className="px-4 py-1.5 rounded-xl bg-[#DCA446] group-hover:bg-[#E5BA5A] border-2 border-[#5E4225] text-xs font-extrabold text-[#2E1C08] shadow-[0_2px_0_#5E4225] transition-colors">
                          คลี่ออก
                        </span>
                      </div>
                    </div>

                    <div className="relative z-10 pt-1.5 border-t border-[#7A2E1D]/25 flex items-center justify-between shrink-0 bg-transparent">
                      <span className="font-extrabold text-xs text-[#38250C]">
                        หน้า 8 / 8
                      </span>
                      <button
                        type="button"
                        onClick={() => handleFlipToSpread(1)}
                        className="px-3 py-1 bg-[#EBD9B2] hover:bg-[#DCA446] border-2 border-[#5E4225] rounded-lg text-xs font-bold text-[#38250C] shadow-[0_1.5px_0_#5E4225] active:translate-y-0.5 transition-all flex items-center gap-1 cursor-pointer"
                      >
                        <BookOpen className="w-3 h-3" />
                        <span>กลับสู่สารบัญ</span>
                      </button>
                    </div>
                  </div>
                </>
              )}

            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* FULL-SCREEN UNFOLDED PARCHMENT SHEET (หน้าสร้างเกมเต็มจอ) */}
      {/* ============================================================ */}
      {isOpen && currentSpread === 4 && builderPaperPhase !== 'folded' && (
        <div
          className={`fixed inset-0 z-50 flex flex-col p-2 sm:p-3 overflow-hidden ${builderPaperPhase === 'unfolding'
              ? 'animate-paper-unfold'
              : builderPaperPhase === 'folding'
                ? 'animate-paper-fold'
                : ''
            }`}
          style={parchmentPaperStyle}
        >
          {/* 4-Panel Accordion Fold (พับขนาน 3 ทบ 4 ตอน) 3D Overlay */}
          {(builderPaperPhase === 'unfolding' || builderPaperPhase === 'folding') && (
            <div className="pointer-events-none fixed inset-0 z-30 flex" style={{ perspective: '2000px' }}>
              {[0, 1, 2, 3].map((panelIdx) => {
                const isOdd = panelIdx % 2 === 0;
                const animClass =
                  builderPaperPhase === 'unfolding'
                    ? isOdd
                      ? 'animate-accordion-odd-open'
                      : 'animate-accordion-even-open'
                    : isOdd
                      ? 'animate-accordion-odd-close'
                      : 'animate-accordion-even-close';
                return (
                  <div
                    key={panelIdx}
                    style={{
                      animationDelay:
                        builderPaperPhase === 'unfolding'
                          ? `${(3 - panelIdx) * 45}ms`
                          : `${panelIdx * 40}ms`,
                    }}
                    className={`relative w-1/4 h-full bg-gradient-to-br from-[#FBF2DC] via-[#F2E0B6] to-[#E5CB94] border-y-[3px] border-[#6E4927] ${
                      panelIdx === 0
                        ? 'border-l-[3px] rounded-l-2xl'
                        : panelIdx === 3
                          ? 'border-r-[3px] rounded-r-2xl'
                          : 'border-l border-[#8C6A3E]/40'
                    } ${
                      isOdd
                        ? 'shadow-[inset_-22px_0_32px_rgba(74,46,24,0.16)]'
                        : 'shadow-[inset_22px_0_32px_rgba(255,250,235,0.32)]'
                    } ${animClass}`}
                  >
                    {/* Matching inner dashed stitching */}
                    <div
                      className={`pointer-events-none absolute inset-y-3 border-y border-dashed border-[#8C6A3E]/45 ${
                        panelIdx === 0
                          ? 'left-3 right-0 border-l rounded-l-xl'
                          : panelIdx === 3
                            ? 'left-0 right-3 border-r rounded-r-xl'
                            : 'inset-x-0'
                      }`}
                    />
                  </div>
                );
              })}
            </div>
          )}

          {/* Framed Parchment Sheet Container (keeps all content cleanly inside the border) */}
          <div
            className={`relative z-10 flex-1 min-h-0 flex flex-col border-2 border-[#7A4E15]/40 rounded-2xl overflow-hidden ${builderPaperPhase === 'unfolding'
                ? 'animate-paper-content-in'
                : builderPaperPhase === 'folding'
                  ? 'animate-paper-content-out'
                  : ''
              }`}
          >
            {/* Top Bar */}
            <header className="relative z-10 px-4 sm:px-6 py-2.5 sm:py-3 border-b-2 border-[#7A2E1D]/30 bg-[#EFE0BA]/85 backdrop-blur-xs flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#8C2418] border-2 border-[#4A140E] flex items-center justify-center shadow-[0_2px_0_#4A140E]">
                  <Wand2 className="w-4 h-4 text-[#FCE29B]" />
                </div>
                <div>
                  <h2 className="font-extrabold text-[#8C2418] text-sm sm:text-lg leading-tight">
                    หน้าสร้างเกมการเรียนรู้
                  </h2>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => foldBuilderPaper()}
                  className="px-3 py-1.5 bg-[#EBD9B2] hover:bg-[#E2CA96] border-2 border-[#5E4225] rounded-xl text-xs font-extrabold text-[#38250C] shadow-[0_2px_0_#5E4225] active:translate-y-0.5 transition-all flex items-center gap-1.5 cursor-pointer"
                  title="พับแผ่นกระดาษเก็บไว้ในหน้าสมุด"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>พับกระดาษเก็บ</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleFlipToSpread(1)}
                  className="px-3 py-1.5 bg-[#8C2418] hover:bg-[#701B11] border-2 border-[#4A140E] rounded-xl text-xs font-extrabold text-[#FFF7E8] shadow-[0_2px_0_#4A140E] active:translate-y-0.5 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>กลับสู่สารบัญ</span>
                </button>
              </div>
            </header>

            {/* Spacious Full-Screen 2-Column Workspace */}
            <div className="relative z-10 flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 p-2.5 sm:p-4 overflow-hidden">
              {/* Left Column: สกัดเนื้อหา & ตั้งค่าเกม */}
              <section className="lg:col-span-5 min-w-0 flex flex-col min-h-0 bg-[#FAF2DD]/80 border-2 border-[#7A2E1D]/30 rounded-2xl p-2.5 sm:p-3 shadow-[0_4px_14px_rgba(74,46,24,0.08)] overflow-hidden">
                <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden pr-1 space-y-2.5 scrollbar-thin">
                  <ContentSection
                    lesson={lesson}
                    onLessonChange={onLessonExtracted}
                    isExtracting={isExtracting}
                    setIsExtracting={setIsExtracting}
                  />

                  <LearnerTypeSection
                    selectedCategories={selectedCategories}
                    onCategoriesChange={onCategoriesChange}
                    features={features}
                    onFeaturesChange={onFeaturesChange}
                    autoEnabledKeys={autoEnabledKeys}
                    difficulty={difficulty}
                    onDifficultyChange={onDifficultyChange}
                    choicesCount={choicesCount}
                    onChoicesCountChange={onChoicesCountChange}
                    hintTimeSec={hintTimeSec}
                    onHintTimeSecChange={onHintTimeChange}
                    sessionTimeMin={sessionTimeMin}
                    onSessionTimeMinChange={onSessionTimeChange}
                    timerEnabled={timerEnabled}
                    onTimerEnabledChange={onTimerEnabledChange}
                  />

                  {lesson?.recommendation?.recommendedTemplates && (
                    <RecommendationSection
                      recommendations={lesson.recommendation.recommendedTemplates}
                      selectedTemplateId={selectedTemplateId}
                      onSelectTemplate={onTemplateSelect}
                    />
                  )}

                  <TemplateSection
                    selectedTemplateId={selectedTemplateId}
                    onTemplateChange={onTemplateSelect}
                    selectedCategories={selectedCategories}
                  />
                </div>

                <div className="pt-3 mt-2 border-t border-[#7A2E1D]/20 shrink-0">
                  <CreateGameButton
                    lesson={lesson}
                    selectedCategories={selectedCategories}
                    selectedTemplateId={selectedTemplateId}
                    questionsCount={questions.length}
                    isGeneratingQuestions={isGeneratingQuestions}
                    isGeneratingGame={isGeneratingGame}
                    onGenerateQuestions={onGenerateQuestions}
                    onGenerateGame={onGenerateGame}
                  />
                </div>
              </section>

              {/* Right Column: เนื้อหาที่ถอดได้ / ชุดคำถาม / พรีวิวเกม */}
              <section className="lg:col-span-7 min-w-0 flex flex-col min-h-0 bg-[#FAF2DD]/80 border-2 border-[#7A2E1D]/30 rounded-2xl p-2.5 sm:p-3.5 shadow-[0_4px_14px_rgba(74,46,24,0.08)] overflow-hidden">
                <div className="pb-2 mb-3 border-b border-[#7A2E1D]/25 flex flex-wrap items-center justify-end gap-2 shrink-0">
                  <div className="flex items-center gap-1 bg-[#DFCA9E]/85 p-1 rounded-xl border border-[#7A2E1D]/35">
                    {lesson && (
                      <button
                        type="button"
                        onClick={() => setPage6Tab('content')}
                        className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${page6Tab === 'content'
                            ? 'bg-[#8C2418] text-[#FFF7E8] shadow-xs'
                            : 'text-[#38250C] hover:bg-[#EBD9B2]'
                          }`}
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>เนื้อหาที่ถอดได้</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setPage6Tab('questions')}
                      className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${page6Tab === 'questions'
                          ? 'bg-[#8C2418] text-[#FFF7E8] shadow-xs'
                          : 'text-[#38250C] hover:bg-[#EBD9B2]'
                        }`}
                    >
                      รายการคำถาม ({questions.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!activeGameConfig && lesson && selectedTemplateId && questions.length > 0) {
                          onGenerateGame();
                        }
                        setPage6Tab('game');
                      }}
                      className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${page6Tab === 'game'
                          ? 'bg-[#5E4225] text-white shadow-xs'
                          : 'text-[#38250C] hover:bg-[#EBD9B2]'
                        }`}
                    >
                      <Gamepad2 className="w-3.5 h-3.5" />
                      <span>พรีวิวเกม</span>
                    </button>
                  </div>
                </div>

                {/* Tab 0: Extracted Lesson Content */}
                {page6Tab === 'content' && (
                  <div className="flex-1 min-h-0 overflow-y-auto pr-2">
                    {lesson ? (
                      <ExtractedLessonView
                        lesson={lesson}
                        questionsCount={questions.length}
                        onNavigateToQuestions={() => setPage6Tab('questions')}
                        onGenerateQuestions={onGenerateQuestions}
                        isGeneratingQuestions={isGeneratingQuestions}
                      />
                    ) : (
                      <div className="py-16 text-center flex flex-col items-center justify-center px-4">
                        <div className="w-16 h-16 rounded-2xl bg-[#F8F0DC] border-2 border-[#5E4225] flex items-center justify-center mb-3 shadow-[0_2px_0_#5E4225]">
                          <BookOpen className="w-8 h-8 text-[#7A4E15]" />
                        </div>
                        <h4 className="font-extrabold text-[#38250C] text-sm sm:text-base mb-1">
                          ยังไม่มีข้อมูลเนื้อหาที่ถอด
                        </h4>
                        <p className="text-xs sm:text-sm text-[#523A1E] max-w-md leading-relaxed">
                          กรุณาใส่ลิงก์ OKRP หรืออัปโหลดไฟล์ในฝั่งซ้าย แล้วกดปุ่ม &quot;ถอดเนื้อหา&quot; เพื่อเริ่มต้น
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Tab 1: Questions Editor */}
                {page6Tab === 'questions' && (
                  <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden pr-1.5 space-y-3">
                    {questions.length > 0 ? (
                      <>
                        <QuestionEditorView
                          questions={questions}
                          onQuestionsChange={onQuestionsChange}
                          templateId={selectedTemplateId || 'categorize'}
                          selectedCategories={selectedCategories}
                          onViewLessonContent={() => setPage6Tab('content')}
                          onProceedToGame={() => {
                            if (!activeGameConfig && lesson && selectedTemplateId) {
                              onGenerateGame();
                            }
                            setPage6Tab('game');
                          }}
                        />
                        <div className="pt-2 flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              if (!activeGameConfig && lesson && selectedTemplateId) {
                                onGenerateGame();
                              }
                              setPage6Tab('game');
                            }}
                            className="w-full py-2.5 bg-[#8C2418] hover:bg-[#701B11] text-[#FFF7E8] border-2 border-[#4A140E] rounded-xl text-sm font-extrabold shadow-[0_2px_0_#4A140E] active:translate-y-0.5 transition-all flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <Gamepad2 className="w-4 h-4 text-[#FCE29B]" />
                            <span>สร้างและทดลองเล่นเกม</span>
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="py-16 text-center flex flex-col items-center justify-center px-4">
                        <div className="w-16 h-16 rounded-2xl bg-[#F8F0DC] border-2 border-[#5E4225] flex items-center justify-center mb-3 shadow-[0_2px_0_#5E4225]">
                          <BookOpen className="w-8 h-8 text-[#7A4E15]" />
                        </div>
                        <h4 className="font-extrabold text-[#38250C] text-sm sm:text-base mb-1">
                          ยังไม่มีรายการคำถาม
                        </h4>
                        <p className="text-xs sm:text-sm text-[#523A1E] max-w-md leading-relaxed mb-4">
                          {lesson
                            ? 'ถอดเนื้อหาบทเรียนเรียบร้อยแล้ว กดปุ่ม "สร้างคำถามด้วย AI" ในฝั่งซ้าย หรือคลิกแท็บ "เนื้อหาที่ถอดได้" ด้านบนเพื่อตรวจสอบเนื้อหา'
                            : 'กรุณาใส่เนื้อหาบทเรียนในฝั่งซ้าย แล้วกดปุ่ม "สร้างคำถามด้วย AI" เพื่อเริ่มต้น'}
                        </p>
                        {lesson && (
                          <button
                            type="button"
                            onClick={() => setPage6Tab('content')}
                            className="px-4 py-2 bg-[#8C2418] hover:bg-[#A32A1C] text-[#FFF7E8] rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-xs cursor-pointer"
                          >
                            <BookOpen className="w-4 h-4" />
                            <span>ดูเนื้อหาที่ถอดได้</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Tab 2: Game Live Preview & Container */}
                {page6Tab === 'game' && (
                  <div className="flex-1 min-h-0 overflow-y-auto pr-2">
                    {activeGameConfig ? (
                      <GameContainer
                        config={activeGameConfig}
                        lesson={activeGameConfig.lesson}
                        onRestartConfig={() => setPage6Tab('questions')}
                        onEditQuestions={() => setPage6Tab('questions')}
                        onNavigateToShowcase={() => handleFlipToSpread(1)}
                      />
                    ) : (
                      <div className="py-16 text-center flex flex-col items-center justify-center px-4">
                        <div className="w-16 h-16 rounded-2xl bg-[#F8F0DC] border-2 border-[#5E4225] flex items-center justify-center mb-3 shadow-[0_2px_0_#5E4225]">
                          <Gamepad2 className="w-8 h-8 text-[#7A4E15]" />
                        </div>
                        <h4 className="font-extrabold text-[#38250C] text-sm sm:text-base mb-1">
                          กำลังรอการสร้างเกม
                        </h4>
                        <p className="text-xs sm:text-sm text-[#523A1E] max-w-md leading-relaxed mb-4">
                          กดสร้างเกมจากคำถามที่มีอยู่เพื่อทดลองเล่นได้ทันที
                        </p>
                        {questions.length > 0 && (
                          <button
                            type="button"
                            onClick={onGenerateGame}
                            disabled={isGeneratingGame}
                            className="px-4 py-2 bg-gradient-to-r from-[#DCA446] to-[#C9933B] hover:from-[#E5BA5A] hover:to-[#DCA446] text-[#2E1C08] border-2 border-[#5E4225] rounded-xl text-xs sm:text-sm font-extrabold shadow-[0_2px_0_#5E4225] active:translate-y-0.5 transition-all cursor-pointer flex items-center gap-1.5"
                          >
                            <Sparkles className="w-4 h-4" />
                            <span>{isGeneratingGame ? 'กำลังประกอบเกม...' : 'ประกอบเกมเดี๋ยวนี้'}</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 3. FULLSCREEN GAME PREVIEW (เล่นเกมแบบเต็มจอ 100% ไม่ใช่ Popup) */}
      {/* ============================================================ */}
      {activePreviewGame && (
        <div className="fixed inset-0 z-50 bg-[#0C121E] flex flex-col w-screen h-screen overflow-hidden animate-in fade-in duration-200">
          {/* Top Fullscreen Control Bar */}
          <div className="h-12 sm:h-14 bg-gradient-to-r from-[#172238] via-[#1E2E4B] to-[#172238] border-b-2 border-[#D4A247]/60 px-3 sm:px-6 flex items-center justify-between shrink-0 shadow-lg text-white">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setActivePreviewGame(null)}
                className="px-2.5 sm:px-3.5 py-1.5 bg-[#253655] hover:bg-[#324872] active:bg-[#1D2B44] text-[#F5D273] border-2 border-[#D4A247]/70 rounded-xl text-xs sm:text-sm font-extrabold shadow-[0_2px_0_#0F172A] active:translate-y-0.5 transition-all flex items-center gap-1.5 cursor-pointer"
                title="กลับสู่สมุด (Esc)"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>กลับสู่สมุด</span>
              </button>

              <div className="h-5 w-px bg-[#D4A247]/30 hidden sm:block" />

              <span className="px-2.5 py-0.5 bg-gradient-to-r from-[#C9883E] to-[#B57428] border border-[#5E4225] rounded-full text-[11px] sm:text-xs font-extrabold text-[#FFF7E8] shrink-0 whitespace-nowrap">
                {activePreviewGame.categoryLabel}
              </span>

              <h3 className="font-extrabold text-xs sm:text-sm md:text-base text-[#F4E6C8] truncate">
                {activePreviewGame.name} • {activePreviewGame.englishTitle}
              </h3>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {orderedGames.slice(0, 7).some(g => g.id === activePreviewGame.id) && (
                <button
                  type="button"
                  onClick={() => handleSelectTemplateAndGoToBuilder(activePreviewGame.id)}
                  className="px-2.5 sm:px-3 py-1 sm:py-1.5 bg-gradient-to-r from-[#DCA446] to-[#C9933B] hover:from-[#E5BA5A] hover:to-[#DCA446] border-2 border-[#4A3414] rounded-xl text-xs font-extrabold text-[#2E1C08] shadow-[0_2px_0_#4A3414] active:translate-y-0.5 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">สร้างเกมจากเทมเพลตนี้</span>
                  <span className="sm:hidden">สร้างเกม</span>
                </button>
              )}

              <button
                type="button"
                onClick={async () => {
                  try {
                    const res = await fetch(`/template/${encodeURIComponent(activePreviewGame.filename)}`);
                    const rawHtml = await res.text();
                    downloadHtmlFile(
                      rawHtml,
                      `${activePreviewGame.id}.html`
                    );
                  } catch (e) {
                    console.error('Download error:', e);
                    alert('ไม่สามารถดาวน์โหลดไฟล์เกมได้');
                  }
                }}
                className="px-2.5 py-1 sm:py-1.5 bg-[#25456E] hover:bg-[#1D3759] text-white border-2 border-[#15253D] rounded-xl text-xs font-extrabold shadow-[0_2px_0_#15253D] active:translate-y-0.5 transition-all flex items-center gap-1 cursor-pointer"
                title="ดาวน์โหลดไฟล์เกม HTML เดี่ยวเพื่อเปิดเล่นออฟไลน์"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden md:inline">ดาวน์โหลด HTML</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const iframe = document.getElementById('preview-game-iframe') as HTMLIFrameElement;
                  if (iframe) {
                    iframe.src = iframe.src;
                  }
                }}
                className="p-1 sm:p-1.5 bg-[#253655] hover:bg-[#324872] border-2 border-[#D4A247]/60 rounded-xl text-[#F5D273] shadow-[0_2px_0_#0F172A] active:translate-y-0.5 transition-all cursor-pointer"
                title="เริ่มเล่นใหม่"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setActivePreviewGame(null)}
                className="p-1 sm:p-1.5 bg-[#E8706A] hover:bg-[#D9534F] text-white border-2 border-[#732B27] rounded-xl shadow-[0_2px_0_#732B27] active:translate-y-0.5 transition-all cursor-pointer ml-1"
                title="ปิดเกมเต็มจอ (Esc)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 100% Fullscreen Iframe Game Area */}
          <div className="flex-1 w-full h-full min-h-0 bg-black relative">
            <iframe
              id="preview-game-iframe"
              src={`/template/${encodeURIComponent(activePreviewGame.filename)}?t=${previewTimestamp}`}
              title={activePreviewGame.name}
              className="w-full h-full border-0 block"
              allow="autoplay; fullscreen; camera; microphone; display-capture"
            />
          </div>
        </div>
      )}

    </div>
  );
}
