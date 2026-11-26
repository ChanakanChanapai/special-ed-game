/**
 * Universal Content-Theme & Accessibility Design System Adapter
 * Implements: Template Mechanics + Central UI Design System + Content Theme
 * 
 * Priority Hierarchy:
 * 1. Safety & Accessibility (Accessibility ALWAYS overrides theme!)
 * 2. Question Content & Evidence Immutability
 * 3. Game Mechanics / Rules
 * 4. Theme & Aesthetics
 */

import { getMinimalistIllustration, MINIMALIST_SVG_CATALOG } from './minimalistIllustrations.js';

export interface ColorPalette {
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  accent: string;
  success: string;
  danger: string;
  border?: string;
  text?: string;
}

export interface ContentThemeSpec {
  themeName: string;
  domain: 'ocean' | 'health' | 'science' | 'history' | 'general';
  palette: ColorPalette;
  visualMotifs: string[];
  backgroundStyle: string;
  characterStyle: string;
  motionStyle: 'none' | 'gentle' | 'moderate';
  contentGrounding: string[];
  themeStatus: 'applied' | 'fallback' | 'accessibility_overridden';
  minimalistSvg?: string;
}

export interface AccessibilityUISpec {
  learnerTypes: string[];
  audioPriority: 'none' | 'low' | 'medium' | 'high';
  imagePriority: 'low' | 'medium' | 'high';
  fontScaleDefault: number;
  minimumTouchTarget: number;
  highContrast: boolean;
  captions: boolean;
  visualFirst: boolean;
  singleSwitch: boolean;
  keyboardSupport: boolean;
  sensoryReduction: boolean;
  dyslexiaFriendlyFont: boolean;
  lineSpacing: number;
  fewChoices: boolean;
  reducedMotion: boolean;
}

// 7 Learner Accessibility Profiles (From references/accessibility-ui-profiles.json)
export const ACCESSIBILITY_PROFILES: Record<string, Partial<AccessibilityUISpec>> = {
  visual: {
    audioPriority: 'high',
    imagePriority: 'low',
    fontScaleDefault: 1.25,
    minimumTouchTarget: 56,
    highContrast: true,
    captions: true,
    visualFirst: false,
    singleSwitch: false,
    keyboardSupport: true,
    sensoryReduction: false,
    dyslexiaFriendlyFont: false,
    lineSpacing: 1.6,
    fewChoices: false,
    reducedMotion: false
  },
  hearing: {
    audioPriority: 'none',
    imagePriority: 'high',
    fontScaleDefault: 1.1,
    minimumTouchTarget: 48,
    highContrast: false,
    captions: true,
    visualFirst: true,
    singleSwitch: false,
    keyboardSupport: true,
    sensoryReduction: false,
    dyslexiaFriendlyFont: false,
    lineSpacing: 1.55,
    fewChoices: false,
    reducedMotion: false
  },
  physical: {
    audioPriority: 'medium',
    imagePriority: 'medium',
    fontScaleDefault: 1.1,
    minimumTouchTarget: 64,
    highContrast: false,
    captions: false,
    visualFirst: false,
    singleSwitch: true,
    keyboardSupport: true,
    sensoryReduction: false,
    dyslexiaFriendlyFont: false,
    lineSpacing: 1.55,
    fewChoices: false,
    reducedMotion: false
  },
  intellectual: {
    audioPriority: 'high',
    imagePriority: 'high',
    fontScaleDefault: 1.15,
    minimumTouchTarget: 56,
    highContrast: false,
    captions: true,
    visualFirst: false,
    singleSwitch: false,
    keyboardSupport: true,
    sensoryReduction: false,
    dyslexiaFriendlyFont: false,
    lineSpacing: 1.65,
    fewChoices: true,
    reducedMotion: false
  },
  behavioral: {
    audioPriority: 'medium',
    imagePriority: 'medium',
    fontScaleDefault: 1.1,
    minimumTouchTarget: 56,
    highContrast: false,
    captions: false,
    visualFirst: false,
    singleSwitch: false,
    keyboardSupport: true,
    sensoryReduction: true,
    dyslexiaFriendlyFont: false,
    lineSpacing: 1.55,
    fewChoices: false,
    reducedMotion: true
  },
  autism: {
    audioPriority: 'low',
    imagePriority: 'high',
    fontScaleDefault: 1.15,
    minimumTouchTarget: 56,
    highContrast: false,
    captions: true,
    visualFirst: true,
    singleSwitch: false,
    keyboardSupport: true,
    sensoryReduction: true,
    dyslexiaFriendlyFont: false,
    lineSpacing: 1.6,
    fewChoices: true,
    reducedMotion: true
  },
  ld: {
    audioPriority: 'high',
    imagePriority: 'medium',
    fontScaleDefault: 1.2,
    minimumTouchTarget: 56,
    highContrast: false,
    captions: true,
    visualFirst: false,
    singleSwitch: false,
    keyboardSupport: true,
    sensoryReduction: false,
    dyslexiaFriendlyFont: true,
    lineSpacing: 1.8,
    fewChoices: false,
    reducedMotion: false
  }
};

// Thai category mapping
export const LEARNER_TYPE_MAP: Record<string, string> = {
  'มองเห็น': 'visual',
  'การมองเห็น': 'visual',
  'visual': 'visual',
  'ได้ยิน': 'hearing',
  'การได้ยิน': 'hearing',
  'hearing': 'hearing',
  'ร่างกาย': 'physical',
  'การเคลื่อนไหว': 'physical',
  'physical': 'physical',
  'สติปัญญา': 'intellectual',
  'intellectual': 'intellectual',
  'สมาธิสั้น': 'behavioral',
  'พฤติกรรม': 'behavioral',
  'adhd': 'behavioral',
  'behavioral': 'behavioral',
  'ออทิสติก': 'autism',
  'autism': 'autism',
  'อ่านเขียน': 'ld',
  'ld': 'ld'
};

/**
 * 1. Content Theme Analyzer:
 * Detects domain and derives palette, motifs, and atmosphere from extracted lesson context
 */
export function analyzeContentTheme(sourceContext: {
  title?: string;
  topic?: string;
  summary?: string;
  keywords?: string[];
}): ContentThemeSpec {
  const textCorpus = [
    sourceContext.title || '',
    sourceContext.topic || '',
    sourceContext.summary || '',
    (sourceContext.keywords || []).join(' ')
  ].join(' ').toLowerCase();

  // Keyword Domain Rules
  const oceanKeywords = ['ทะเล', 'ปลา', 'น้ำ', 'มหาสมุทร', 'ชายหาด', 'สัตว์น้ำ', 'แม่น้ำ', 'คลอง', 'เรือ', 'ประมง'];
  const healthKeywords = ['สุขภาพ', 'อาหาร', 'ยา', 'โรค', 'ร่างกาย', 'ฟัน', 'มือ', 'ล้างมือ', 'ผัก', 'ผลไม้', 'ออกกำลังกาย', 'สุขอนามัย', 'นิ่ว'];
  const scienceKeywords = ['วิทยาศาสตร์', 'อวกาศ', 'ดาว', 'ดวงดาว', 'สุริยะ', 'พลังงาน', 'ไฟฟ้า', 'ทดลอง', 'สาร', 'แรง', 'หุ่นยนต์', 'โลก'];
  const historyKeywords = ['ประวัติศาสตร์', 'สุโขทัย', 'อยุธยา', 'กษัตริย์', 'ธงชาติ', 'วัฒนธรรม', 'ประเพณี', 'ไทย', 'วัด', 'โบราณ', 'สังคม'];

  let domain: 'ocean' | 'health' | 'science' | 'history' | 'general' = 'general';
  let matchedGrounding: string[] = [];

  const countMatches = (list: string[]) => {
    let matches: string[] = [];
    list.forEach(kw => {
      if (textCorpus.includes(kw)) matches.push(kw);
    });
    return matches;
  };

  const oceanMatches = countMatches(oceanKeywords);
  const healthMatches = countMatches(healthKeywords);
  const scienceMatches = countMatches(scienceKeywords);
  const historyMatches = countMatches(historyKeywords);

  const maxMatch = Math.max(oceanMatches.length, healthMatches.length, scienceMatches.length, historyMatches.length);

  if (maxMatch > 0) {
    if (healthMatches.length === maxMatch) {
      domain = 'health';
      matchedGrounding = healthMatches;
    } else if (oceanMatches.length === maxMatch) {
      domain = 'ocean';
      matchedGrounding = oceanMatches;
    } else if (scienceMatches.length === maxMatch) {
      domain = 'science';
      matchedGrounding = scienceMatches;
    } else if (historyMatches.length === maxMatch) {
      domain = 'history';
      matchedGrounding = historyMatches;
    }
  }

  const primaryKw = (matchedGrounding && matchedGrounding[0]) || (sourceContext.keywords && sourceContext.keywords[0]) || sourceContext.title || '';
  const svg = getMinimalistIllustration(domain, primaryKw);

  switch (domain) {
    case 'health':
      return {
        themeName: 'สุขภาพและสุขอนามัยสดใส',
        domain: 'health',
        palette: {
          primary: '#0284C7',
          secondary: '#10B981',
          background: '#F0FDF4',
          surface: '#FFFFFF',
          accent: '#F59E0B',
          success: '#16A34A',
          danger: '#DC2626',
          border: '#0284C7',
          text: '#0F172A'
        },
        visualMotifs: ['หยดน้ำ', 'หัวใจสุขภาพ', 'รอยยิ้ม', 'ผลไม้'],
        backgroundStyle: 'clean_soft_health',
        characterStyle: 'friendly_health_companion',
        motionStyle: 'gentle',
        contentGrounding: matchedGrounding,
        themeStatus: 'applied',
        minimalistSvg: svg
      };

    case 'ocean':
      return {
        themeName: 'ธรรมชาติและสายน้ำสดชื่น',
        domain: 'ocean',
        palette: {
          primary: '#0369A1',
          secondary: '#0EA5E9',
          background: '#F0F9FF',
          surface: '#FFFFFF',
          accent: '#F97316',
          success: '#16A34A',
          danger: '#DC2626',
          border: '#0369A1',
          text: '#0C4A6E'
        },
        visualMotifs: ['เกลียวคลื่น', 'ฟองสบู่', 'หยดน้ำ', 'ปลาตัวน้อย'],
        backgroundStyle: 'soft_flowing_ocean',
        characterStyle: 'friendly_explorer',
        motionStyle: 'gentle',
        contentGrounding: matchedGrounding,
        themeStatus: 'applied',
        minimalistSvg: svg
      };

    case 'science':
      return {
        themeName: 'วิทยาศาสตร์และนักสำรวจอวกาศ',
        domain: 'science',
        palette: {
          primary: '#4338CA',
          secondary: '#06B6D4',
          background: '#F5F3FF',
          surface: '#FFFFFF',
          accent: '#F59E0B',
          success: '#10B981',
          danger: '#EF4444',
          border: '#4338CA',
          text: '#1E1B4B'
        },
        visualMotifs: ['ดวงดาว', 'หลอดทดลอง', 'อะตอม', 'ประกายดาว'],
        backgroundStyle: 'deep_cosmic_soft',
        characterStyle: 'curious_inventor',
        motionStyle: 'gentle',
        contentGrounding: matchedGrounding,
        themeStatus: 'applied',
        minimalistSvg: svg
      };

    case 'history':
      return {
        themeName: 'ประวัติศาสตร์และวัฒนธรรมไทย',
        domain: 'history',
        palette: {
          primary: '#854D0E',
          secondary: '#B45309',
          background: '#FEFCE8',
          surface: '#FFFFFF',
          accent: '#D97706',
          success: '#15803D',
          danger: '#B91C1C',
          border: '#854D0E',
          text: '#422006'
        },
        visualMotifs: ['ศิลาจารึก', 'ใบลาน', 'ลายไทยประยุกต์', 'แผนที่โบราณ'],
        backgroundStyle: 'warm_parchment',
        characterStyle: 'historical_storyteller',
        motionStyle: 'gentle',
        contentGrounding: matchedGrounding,
        themeStatus: 'applied',
        minimalistSvg: svg
      };

    default:
      return {
        themeName: 'บรรยากาศเป็นมิตร สบายตา (Style Lock v2)',
        domain: 'general',
        palette: {
          primary: '#172033',
          secondary: '#2457D6',
          background: '#F7F9FC',
          surface: '#FFFFFF',
          accent: '#FFB000',
          success: '#176B3A',
          danger: '#E8735A',
          border: '#172033',
          text: '#172033'
        },
        visualMotifs: ['ดวงดาว', 'เหรียญทอง', 'รอยยิ้ม'],
        backgroundStyle: 'chunky_candy_flat',
        characterStyle: 'un_jai_and_im_boon',
        motionStyle: 'gentle',
        contentGrounding: [],
        themeStatus: 'fallback',
        minimalistSvg: svg
      };
  }
}

/**
 * 2. Accessibility UI Resolver:
 * Resolves specific UI specs based on selected learner types
 */
export function resolveAccessibilityUISpec(learnerTypesInput: string[] = []): AccessibilityUISpec {
  // Normalize types
  const canonicalTypes = learnerTypesInput.map(t => LEARNER_TYPE_MAP[t.toLowerCase()] || t);

  // Defaults
  const spec: AccessibilityUISpec = {
    learnerTypes: canonicalTypes,
    audioPriority: 'medium',
    imagePriority: 'medium',
    fontScaleDefault: 1.0,
    minimumTouchTarget: 48,
    highContrast: false,
    captions: false,
    visualFirst: false,
    singleSwitch: false,
    keyboardSupport: true,
    sensoryReduction: false,
    dyslexiaFriendlyFont: false,
    lineSpacing: 1.55,
    fewChoices: false,
    reducedMotion: false
  };

  // Merge learner profiles
  canonicalTypes.forEach(t => {
    const p = ACCESSIBILITY_PROFILES[t];
    if (!p) return;

    if (p.audioPriority === 'high') spec.audioPriority = 'high';
    else if (p.audioPriority === 'none' && spec.audioPriority !== 'high') spec.audioPriority = 'none';

    if (p.imagePriority === 'high') spec.imagePriority = 'high';
    if (p.fontScaleDefault && p.fontScaleDefault > spec.fontScaleDefault) spec.fontScaleDefault = p.fontScaleDefault;
    if (p.minimumTouchTarget && p.minimumTouchTarget > spec.minimumTouchTarget) spec.minimumTouchTarget = p.minimumTouchTarget;
    if (p.highContrast) spec.highContrast = true;
    if (p.captions) spec.captions = true;
    if (p.visualFirst) spec.visualFirst = true;
    if (p.singleSwitch) spec.singleSwitch = true;
    if (p.sensoryReduction) spec.sensoryReduction = true;
    if (p.dyslexiaFriendlyFont) spec.dyslexiaFriendlyFont = true;
    if (p.lineSpacing && p.lineSpacing > spec.lineSpacing) spec.lineSpacing = p.lineSpacing;
    if (p.fewChoices) spec.fewChoices = true;
    if (p.reducedMotion) spec.reducedMotion = true;
  });

  return spec;
}

/**
 * 3. Accessibility Guardrails (The Golden Rule):
 * Accessibility ALWAYS overrides Content Theme if any conflict occurs!
 */
export function applyThemeGuardrails(theme: ContentThemeSpec, uiSpec: AccessibilityUISpec): ContentThemeSpec {
  const result: ContentThemeSpec = JSON.parse(JSON.stringify(theme));

  // Guardrail 1: High Contrast Mode for Visual Impairment
  if (uiSpec.highContrast || uiSpec.learnerTypes.includes('visual')) {
    result.themeStatus = 'accessibility_overridden';
    result.palette = {
      primary: '#FFB000',
      secondary: '#FFFFFF',
      background: '#101726',
      surface: '#172033',
      accent: '#FFB000',
      success: '#4ADE80',
      danger: '#F87171',
      border: '#FFB000',
      text: '#FFB000'
    };
    result.backgroundStyle = 'high_contrast_solid';
    result.motionStyle = 'none';
  }

  // Guardrail 2: Sensory Reduction for Autism & ADHD
  if (uiSpec.sensoryReduction || uiSpec.reducedMotion) {
    result.motionStyle = 'none';
    if (result.palette.background === '#FFFFFF') {
      result.palette.background = '#FFFDF8'; // Soft warm cream instead of harsh white
    }
  }

  return result;
}

/**
 * 4. CSS Injection Generator:
 * Generates the CSS rules that override CSS variables in the game template cleanly
 */
export function generateThemeCss(theme: ContentThemeSpec, uiSpec: AccessibilityUISpec): string {
  const pal = theme.palette;
  const isHighContrast = uiSpec.highContrast || theme.themeStatus === 'accessibility_overridden';

  return `
  <!-- Central UI Design System & Content Theme Tokens (Auto-Injected) -->
  <style id="central-ui-theme">
    :root {
      /* Content Theme Palette */
      --color-primary: ${pal.primary};
      --color-secondary: ${pal.secondary};
      --color-bg: ${pal.background};
      --color-surface: ${pal.surface};
      --color-accent: ${pal.accent};
      --color-success: ${pal.success};
      --color-danger: ${pal.danger};
      --color-border: ${pal.border || pal.primary};
      --color-text-primary: ${pal.text || '#172033'};
      
      /* Accessibility Tokens */
      --font-scale: ${uiSpec.fontScaleDefault};
      --target-min-size: ${uiSpec.minimumTouchTarget}px;
      --line-height-base: ${uiSpec.lineSpacing};
    }

    body {
      background-color: var(--color-bg) !important;
      color: var(--color-text-primary) !important;
      line-height: var(--line-height-base) !important;
    }

    /* Chunky Tactile Buttons with Minimum Touch Target */
    button, .btn, .choice-btn, .choice {
      min-height: var(--target-min-size) !important;
    }

    ${uiSpec.dyslexiaFriendlyFont ? `
    * {
      font-family: 'Prompt', 'Sarabun', 'Noto Sans Thai', sans-serif !important;
      letter-spacing: 0.03em !important;
    }
    ` : ''}

    ${uiSpec.reducedMotion ? `
    *, *::before, *::after {
      animation-duration: 0.001ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.001ms !important;
    }
    ` : ''}

    /* Cute Minimalist Line-Art Illustration */
    .minimalist-svg, .theme-illustration {
      width: 100%;
      height: 100%;
      max-width: 96px;
      max-height: 96px;
      display: inline-block;
      vertical-align: middle;
      filter: drop-shadow(0 2px 4px rgba(23, 32, 51, 0.06));
    }
    .illustration-slot {
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 8px auto;
      width: 80px;
      height: 80px;
    }

    ${isHighContrast ? `
    body, html {
      background-color: #101726 !important;
      color: #FFB000 !important;
    }
    .card, .choice, .prompt, main, header, .box {
      background-color: #172033 !important;
      border-color: #FFB000 !important;
      color: #FFB000 !important;
    }
    button {
      border: 3px solid #FFB000 !important;
      color: #FFB000 !important;
    }
    ` : ''}
  </style>
  <script>
    window.CONTENT_THEME = ${JSON.stringify(theme)};
    window.ACCESSIBILITY_UI_SPEC = ${JSON.stringify(uiSpec)};
    window.THEME_SVG = ${JSON.stringify(theme.minimalistSvg || '')};
    window.MINIMALIST_SVGS = ${JSON.stringify(MINIMALIST_SVG_CATALOG)};
  </script>
  `;
}
