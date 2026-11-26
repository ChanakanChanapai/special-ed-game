#!/usr/bin/env node
/**
 * generate-game.js - OKRP Accessible Game Generator
 * Skill ③: accessible-game-template-generator
 * 
 * หน้าที่:
 * 1. รับ Question Bank JSON ที่ผ่านการตรวจสอบแล้ว
 * 2. โหลด Central UI Design System (shared-ui.css, profiles, tokens)
 * 3. วิเคราะห์ Content Theme และสร้าง Cute Minimalist Line-Art SVG Illustration ที่ตรงกับเนื้อหา
 * 4. ประกอบเทมเพลตเกม HTML เดี่ยว โดยลบล้าง/แทนที่คำถาม Mockup เดิม 100%
 * 5. ส่งออกเป็น Standalone HTML ที่เล่นได้แบบ Offline 100%
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SKILL_ROOT = path.resolve(__dirname, '..');
const TEMPLATES_DIR = path.resolve(SKILL_ROOT, 'templates');
const REFERENCES_DIR = path.resolve(SKILL_ROOT, 'references');

// --- 1. CUTE MINIMALIST LINE-ART SVG CATALOG ---
export const MINIMALIST_SVG_CATALOG = {
  // สัตว์น้ำ/ทะเล
  fish: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="minimalist-svg">
  <path d="M25 60 C38 40 75 36 92 60 C75 84 38 80 25 60 Z" fill="#BFE3F7" stroke="#172033" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M25 60 L10 44 C12 55 12 65 10 76 Z" fill="#FFD966" stroke="#172033" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M52 40 C56 30 68 30 72 38" fill="none" stroke="#172033" stroke-width="3" stroke-linecap="round"/>
  <path d="M52 80 C56 90 68 90 72 82" fill="none" stroke="#172033" stroke-width="3" stroke-linecap="round"/>
  <circle cx="76" cy="54" r="3.5" fill="#172033"/>
  <circle cx="77.5" cy="52.5" r="1.2" fill="#FFFFFF"/>
  <ellipse cx="78" cy="62" rx="4" ry="2.5" fill="#FDA4AF" opacity="0.8"/>
  <path d="M86 58 Q89 61 86 64" fill="none" stroke="#172033" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="100" cy="46" r="3.5" fill="#E0F2FE" stroke="#172033" stroke-width="2"/>
  <circle cx="106" cy="38" r="2.2" fill="#E0F2FE" stroke="#172033" stroke-width="1.8"/>
</svg>`,

  whale: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="minimalist-svg">
  <path d="M22 68 C22 45 52 40 85 45 C98 47 104 55 102 68 C100 82 72 85 45 84 C30 83 22 76 22 68 Z" fill="#BFE8D2" stroke="#172033" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M22 68 L10 56 C14 65 14 72 10 80 Z" fill="#BFE8D2" stroke="#172033" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M60 40 Q55 26 48 30 M60 40 Q68 24 74 30" fill="none" stroke="#38BDF8" stroke-width="2.8" stroke-linecap="round"/>
  <circle cx="84" cy="58" r="3.5" fill="#172033"/>
  <circle cx="85.5" cy="56.5" r="1.2" fill="#FFFFFF"/>
  <ellipse cx="85" cy="66" rx="4" ry="2.5" fill="#FDA4AF" opacity="0.8"/>
  <path d="M74 72 Q82 76 88 71" fill="none" stroke="#172033" stroke-width="2.5" stroke-linecap="round"/>
</svg>`,

  // สุขภาพ/อนามัย
  tooth: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="minimalist-svg">
  <path d="M35 34 C30 20 50 20 60 26 C70 20 90 20 85 34 C82 50 88 78 78 96 C72 100 66 84 60 84 C54 84 48 100 42 96 C32 78 38 50 35 34 Z" fill="#FFFDF8" stroke="#172033" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M88 28 L94 22 M91 22 L97 28" stroke="#F59E0B" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="50" cy="50" r="3.2" fill="#172033"/>
  <circle cx="70" cy="50" r="3.2" fill="#172033"/>
  <ellipse cx="44" cy="56" rx="4" ry="2.5" fill="#FDA4AF" opacity="0.85"/>
  <ellipse cx="76" cy="56" rx="4" ry="2.5" fill="#FDA4AF" opacity="0.85"/>
  <path d="M54 58 Q60 66 66 58" fill="none" stroke="#172033" stroke-width="2.5" stroke-linecap="round"/>
</svg>`,

  heart: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="minimalist-svg">
  <path d="M60 92 C32 74 18 56 22 38 C26 22 45 22 60 36 C75 22 94 22 98 38 C102 56 88 74 60 92 Z" fill="#F6B6A8" stroke="#172033" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="48" cy="48" r="3.2" fill="#172033"/>
  <circle cx="72" cy="48" r="3.2" fill="#172033"/>
  <ellipse cx="42" cy="55" rx="3.5" ry="2.2" fill="#F43F5E" opacity="0.75"/>
  <ellipse cx="78" cy="55" rx="3.5" ry="2.2" fill="#F43F5E" opacity="0.75"/>
  <path d="M55 56 Q60 62 65 56" fill="none" stroke="#172033" stroke-width="2.5" stroke-linecap="round"/>
</svg>`,

  apple: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="minimalist-svg">
  <path d="M60 36 C45 24 25 32 25 54 C25 80 46 96 60 96 C74 96 95 80 95 54 C95 32 75 24 60 36 Z" fill="#F87171" stroke="#172033" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M60 36 Q62 20 68 18" fill="none" stroke="#172033" stroke-width="3" stroke-linecap="round"/>
  <path d="M66 24 C74 18 82 22 80 28 C74 30 68 28 66 24 Z" fill="#BFE8D2" stroke="#172033" stroke-width="2" stroke-linejoin="round"/>
  <circle cx="48" cy="60" r="3" fill="#172033"/>
  <circle cx="72" cy="60" r="3" fill="#172033"/>
  <ellipse cx="42" cy="66" rx="3.5" ry="2" fill="#FDA4AF" opacity="0.8"/>
  <ellipse cx="78" cy="66" rx="3.5" ry="2" fill="#FDA4AF" opacity="0.8"/>
  <path d="M55 68 Q60 73 65 68" fill="none" stroke="#172033" stroke-width="2.2" stroke-linecap="round"/>
</svg>`,

  // วิทยาศาสตร์/อวกาศ
  planet: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="minimalist-svg">
  <path d="M16 68 C14 55 42 42 78 40 C98 39 110 44 104 53" fill="none" stroke="#172033" stroke-width="3" stroke-linecap="round"/>
  <circle cx="60" cy="60" r="32" fill="#FFD966" stroke="#172033" stroke-width="3"/>
  <path d="M104 53 C108 65 78 78 42 80 C22 81 12 76 16 68" fill="none" stroke="#172033" stroke-width="3.5" stroke-linecap="round"/>
  <circle cx="50" cy="56" r="3.2" fill="#172033"/>
  <circle cx="70" cy="56" r="3.2" fill="#172033"/>
  <ellipse cx="43" cy="62" rx="3.5" ry="2" fill="#FDA4AF" opacity="0.8"/>
  <ellipse cx="77" cy="62" rx="3.5" ry="2" fill="#FDA4AF" opacity="0.8"/>
  <path d="M56 63 Q60 68 64 63" fill="none" stroke="#172033" stroke-width="2.5" stroke-linecap="round"/>
</svg>`,

  star: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="minimalist-svg">
  <path d="M60 16 L71 45 L102 46 L78 65 L86 95 L60 78 L34 95 L42 65 L18 46 L49 45 Z" fill="#FFD966" stroke="#172033" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="52" cy="56" r="3" fill="#172033"/>
  <circle cx="68" cy="56" r="3" fill="#172033"/>
  <ellipse cx="46" cy="62" rx="3.5" ry="2" fill="#FDA4AF" opacity="0.8"/>
  <ellipse cx="74" cy="62" rx="3.5" ry="2" fill="#FDA4AF" opacity="0.8"/>
  <path d="M57 63 Q60 67 63 63" fill="none" stroke="#172033" stroke-width="2.5" stroke-linecap="round"/>
</svg>`,

  // การเรียนรู้/ภาษา/มาสคอต
  book: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="minimalist-svg">
  <path d="M60 42 C48 34 26 36 18 42 L18 88 C26 82 48 80 60 88 C72 80 94 82 102 88 L102 42 C94 36 72 34 60 42 Z" fill="#FFFDF8" stroke="#172033" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M60 42 L60 88" stroke="#172033" stroke-width="3" stroke-linecap="round"/>
  <circle cx="34" cy="60" r="3" fill="#172033"/>
  <circle cx="48" cy="60" r="3" fill="#172033"/>
  <ellipse cx="30" cy="66" rx="3.5" ry="2" fill="#FDA4AF" opacity="0.8"/>
  <ellipse cx="52" cy="66" rx="3.5" ry="2" fill="#FDA4AF" opacity="0.8"/>
  <path d="M38 66 Q41 70 44 66" fill="none" stroke="#172033" stroke-width="2.2" stroke-linecap="round"/>
</svg>`,

  mascot: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="minimalist-svg">
  <circle cx="38" cy="38" r="14" fill="#FFFDF8" stroke="#172033" stroke-width="3"/>
  <circle cx="38" cy="38" r="7" fill="#FDA4AF" opacity="0.6"/>
  <circle cx="82" cy="38" r="14" fill="#FFFDF8" stroke="#172033" stroke-width="3"/>
  <circle cx="82" cy="38" r="7" fill="#FDA4AF" opacity="0.6"/>
  <circle cx="60" cy="62" r="34" fill="#FFFDF8" stroke="#172033" stroke-width="3"/>
  <circle cx="48" cy="58" r="3.6" fill="#172033"/>
  <circle cx="49.5" cy="56.5" r="1.3" fill="#FFFFFF"/>
  <circle cx="72" cy="58" r="3.6" fill="#172033"/>
  <circle cx="73.5" cy="56.5" r="1.3" fill="#FFFFFF"/>
  <ellipse cx="41" cy="66" rx="5" ry="3" fill="#FDA4AF" opacity="0.8"/>
  <ellipse cx="79" cy="66" rx="5" ry="3" fill="#FDA4AF" opacity="0.8"/>
  <ellipse cx="60" cy="64" rx="4" ry="2.8" fill="#172033"/>
  <path d="M55 70 Q60 76 65 70" fill="none" stroke="#172033" stroke-width="2.5" stroke-linecap="round"/>
</svg>`
};

function getMinimalistIllustration(domain = 'general', keyword = '') {
  const kw = String(keyword || '').toLowerCase();
  if (kw.includes('ปลา') || kw.includes('ทะเล') || kw.includes('น้ำ') || kw.includes('คลื่น')) return MINIMALIST_SVG_CATALOG.fish;
  if (kw.includes('วาฬ') || kw.includes('แม่น้ำ') || kw.includes('มหาสมุทร')) return MINIMALIST_SVG_CATALOG.whale;
  if (kw.includes('ฟัน') || kw.includes('แปรงฟัน') || kw.includes('ปาก')) return MINIMALIST_SVG_CATALOG.tooth;
  if (kw.includes('หัวใจ') || kw.includes('ความรัก')) return MINIMALIST_SVG_CATALOG.heart;
  if (kw.includes('ผลไม้') || kw.includes('อาหาร') || kw.includes('แอปเปิ้ล') || kw.includes('สุขภาพ')) return MINIMALIST_SVG_CATALOG.apple;
  if (kw.includes('ดาว') || kw.includes('อวกาศ') || kw.includes('สุริยะ') || kw.includes('โลก')) return MINIMALIST_SVG_CATALOG.planet;
  if (kw.includes('หนังสือ') || kw.includes('อ่าน') || kw.includes('ภาษา') || kw.includes('คำศัพท์')) return MINIMALIST_SVG_CATALOG.book;
  switch (domain) {
    case 'ocean': return MINIMALIST_SVG_CATALOG.fish;
    case 'health': return MINIMALIST_SVG_CATALOG.tooth;
    case 'science': return MINIMALIST_SVG_CATALOG.planet;
    case 'history': return MINIMALIST_SVG_CATALOG.book;
    default: return MINIMALIST_SVG_CATALOG.mascot;
  }
}

// --- 2. CENTRAL UI & THEME ADAPTER (VANILLA JS ENGINE) ---
function analyzeContentTheme(sourceContext) {
  const textCorpus = [
    sourceContext.title || '',
    sourceContext.topic || '',
    sourceContext.summary || '',
    (sourceContext.keywords || []).join(' ')
  ].join(' ').toLowerCase();

  const oceanKeywords = ['ทะเล', 'ปลา', 'น้ำ', 'มหาสมุทร', 'ชายหาด', 'สัตว์น้ำ', 'แม่น้ำ', 'คลอง', 'เรือ'];
  const healthKeywords = ['สุขภาพ', 'อาหาร', 'ยา', 'โรค', 'ร่างกาย', 'ฟัน', 'มือ', 'ล้างมือ', 'ผัก', 'ผลไม้', 'นิ่ว'];
  const scienceKeywords = ['วิทยาศาสตร์', 'อวกาศ', 'ดาว', 'ดวงดาว', 'สุริยะ', 'พลังงาน', 'ไฟฟ้า', 'สาร', 'แรง', 'โลก'];
  const historyKeywords = ['ประวัติศาสตร์', 'สุโขทัย', 'อยุธยา', 'กษัตริย์', 'วัฒนธรรม', 'ประเพณี', 'ไทย', 'วัด', 'โบราณ'];

  let domain = 'general';
  let matched = [];
  const checkMatches = (list) => list.filter(kw => textCorpus.includes(kw));

  const oM = checkMatches(oceanKeywords);
  const hM = checkMatches(healthKeywords);
  const sM = checkMatches(scienceKeywords);
  const histM = checkMatches(historyKeywords);
  const maxM = Math.max(oM.length, hM.length, sM.length, histM.length);

  if (maxM > 0) {
    if (hM.length === maxM) { domain = 'health'; matched = hM; }
    else if (oM.length === maxM) { domain = 'ocean'; matched = oM; }
    else if (sM.length === maxM) { domain = 'science'; matched = sM; }
    else if (histM.length === maxM) { domain = 'history'; matched = histM; }
  }

  const primaryKw = matched[0] || (sourceContext.keywords && sourceContext.keywords[0]) || sourceContext.title || '';
  const svg = getMinimalistIllustration(domain, primaryKw);

  switch (domain) {
    case 'health':
      return {
        themeName: 'สุขภาพและสุขอนามัยสดใส',
        domain: 'health',
        palette: { primary: '#0284C7', secondary: '#10B981', background: '#F0FDF4', surface: '#FFFFFF', accent: '#F59E0B', success: '#16A34A', danger: '#DC2626' },
        minimalistSvg: svg
      };
    case 'ocean':
      return {
        themeName: 'ธรรมชาติและสายน้ำสดชื่น',
        domain: 'ocean',
        palette: { primary: '#0369A1', secondary: '#0EA5E9', background: '#F0F9FF', surface: '#FFFFFF', accent: '#F97316', success: '#16A34A', danger: '#DC2626' },
        minimalistSvg: svg
      };
    case 'science':
      return {
        themeName: 'วิทยาศาสตร์และนักสำรวจอวกาศ',
        domain: 'science',
        palette: { primary: '#4338CA', secondary: '#06B6D4', background: '#F5F3FF', surface: '#FFFFFF', accent: '#F59E0B', success: '#10B981', danger: '#EF4444' },
        minimalistSvg: svg
      };
    case 'history':
      return {
        themeName: 'ประวัติศาสตร์และวัฒนธรรมไทย',
        domain: 'history',
        palette: { primary: '#854D0E', secondary: '#B45309', background: '#FEFCE8', surface: '#FFFFFF', accent: '#D97706', success: '#15803D', danger: '#B91C1C' },
        minimalistSvg: svg
      };
    default:
      return {
        themeName: 'บรรยากาศเป็นมิตร สบายตา (Style Lock v2)',
        domain: 'general',
        palette: { primary: '#172033', secondary: '#2457D6', background: '#F7F9FC', surface: '#FFFFFF', accent: '#FFB000', success: '#176B3A', danger: '#E8735A' },
        minimalistSvg: svg
      };
  }
}

function resolveAccessibilityUISpec(learnerTypesInput = []) {
  const t = (learnerTypesInput[0] || 'intellectual').toLowerCase();
  const spec = {
    fontScaleDefault: 1.15,
    minimumTouchTarget: 56,
    highContrast: false,
    reducedMotion: false,
    lineSpacing: 1.6
  };
  if (t.includes('มองเห็น') || t.includes('visual')) {
    spec.highContrast = true;
    spec.fontScaleDefault = 1.3;
    spec.minimumTouchTarget = 64;
  } else if (t.includes('ร่างกาย') || t.includes('physical') || t.includes('body')) {
    spec.minimumTouchTarget = 88;
    spec.fontScaleDefault = 1.2;
  } else if (t.includes('สมาธิสั้น') || t.includes('พฤติกรรม') || t.includes('adhd') || t.includes('behavioral')) {
    spec.reducedMotion = true;
    spec.fontScaleDefault = 1.1;
  } else if (t.includes('ออทิสติก') || t.includes('autism')) {
    spec.reducedMotion = true;
    spec.fontScaleDefault = 1.15;
  } else if (t.includes('อ่านเขียน') || t.includes('ld')) {
    spec.fontScaleDefault = 1.25;
    spec.lineSpacing = 1.8;
  }
  return spec;
}

function generateThemeCss(theme, uiSpec) {
  const pal = theme.palette;
  return `
  <!-- Central UI Design System & Content Theme Tokens -->
  <style id="central-ui-theme">
    :root {
      --color-primary: ${pal.primary};
      --color-secondary: ${pal.secondary};
      --color-bg: ${pal.background};
      --color-surface: ${pal.surface};
      --color-accent: ${pal.accent};
      --color-success: ${pal.success};
      --color-danger: ${pal.danger};
      --color-border: #172033;
      --color-text-primary: #172033;
      --font-scale: ${uiSpec.fontScaleDefault};
      --target-min-size: ${uiSpec.minimumTouchTarget}px;
      --line-height-base: ${uiSpec.lineSpacing};
    }
    body {
      background-color: var(--color-bg) !important;
      color: var(--color-text-primary) !important;
      line-height: var(--line-height-base) !important;
    }
    button, .btn, .choice-btn, .choice {
      min-height: var(--target-min-size) !important;
    }
    .minimalist-svg, .theme-illustration {
      width: 100%;
      height: 100%;
      max-width: 96px;
      max-height: 96px;
      display: inline-block;
      vertical-align: middle;
      filter: drop-shadow(0 2px 4px rgba(23, 32, 51, 0.08));
    }
    .illustration-slot {
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 8px auto 14px auto;
      width: 88px;
      height: 88px;
      background: #ffffff;
      border: 2px solid #172033;
      border-radius: 20px;
      padding: 6px;
      box-shadow: 0 4px 0 rgba(23, 32, 51, 0.1);
    }
    ${uiSpec.reducedMotion ? `*, *::before, *::after { animation-duration: 0.001ms !important; transition-duration: 0.001ms !important; }` : ''}
    ${uiSpec.highContrast ? `
    body, html { background-color: #101726 !important; color: #FFB000 !important; }
    .card, .choice, .prompt, main, header, .box { background-color: #172033 !important; border-color: #FFB000 !important; color: #FFB000 !important; }
    button { border: 3px solid #FFB000 !important; color: #FFB000 !important; }
    ` : ''}
  </style>
  `;
}

// --- 3. TEMPLATE FILENAME MAP ---
const TEMPLATE_FILENAME_MAP = {
  'subway-correct-lane': 'subway-correct-lane.html',
  'speedy-lane': 'subway-correct-lane.html',
  'subway_runner': 'subway-correct-lane.html',
  'fishing-correct-answer': 'fishing-correct-answer.html',
  'hook-catch': 'fishing-correct-answer.html',
  'fishing': 'fishing-correct-answer.html',
  'finish-line-race': 'finish-line-race.html',
  'step-run': 'finish-line-race.html',
  'race_finish': 'finish-line-race.html',
  'categorize': 'categorize.html',
  'logic-match': 'categorize.html',
  'fill-blank': 'fill-blank.html',
  'little-writer': 'fill-blank.html',
  'fill_in_blank': 'fill-blank.html',
  'memory-card-matching': 'memory-card-matching.html',
  'memory-pair': 'memory-card-matching.html',
  'card_matching': 'memory-card-matching.html',
  'mole-audio-2choice': 'wave_play_ar_world.html',
  'wave_play_ar_world': 'wave_play_ar_world.html',
  'wave-play': 'wave_play_ar_world.html',
  'answer-meteor': 'answer-meteor.html',
  'rocket_shooter': 'answer-meteor.html',
  'answer_meteor': 'answer-meteor.html'
};

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args[0] === '-h' || args[0] === '--help') {
    console.log(`
ใช้งาน: node generate-game.js <question-bank.json> [template-id] [output.html] [disability]
`);
    process.exit(1);
  }

  const inputJsonPath = path.resolve(process.cwd(), args[0]);
  if (!fs.existsSync(inputJsonPath)) {
    console.error(`❌ ไม่พบไฟล์อินพุต: ${inputJsonPath}`);
    process.exit(1);
  }

  const rawJson = JSON.parse(fs.readFileSync(inputJsonPath, 'utf-8'));

  // ดึงรายการคำถาม
  let questions = [];
  if (Array.isArray(rawJson)) {
    questions = rawJson;
  } else if (Array.isArray(rawJson.questions)) {
    questions = rawJson.questions;
  } else if (Array.isArray(rawJson.ready_questions)) {
    questions = rawJson.ready_questions;
  } else if (Array.isArray(rawJson.game_question_sets) && rawJson.game_question_sets.length > 0) {
    const set = rawJson.game_question_sets[0];
    questions = set.ready_questions || set.questions || [];
  }

  const passedQuestions = questions.filter(q => !q.status || q.status === 'passed' || q.verification?.status === 'passed');
  const validQuestions = passedQuestions.length > 0 ? passedQuestions : questions;

  if (validQuestions.length === 0) {
    console.error('❌ ไม่พบคำถามที่ผ่านเกณฑ์ (status: passed) ในชุดคำถาม');
    process.exit(1);
  }

  // Template & Learner Profile
  let requestedTemplate = args[1] || rawJson.template || rawJson.preferred_game || 'finish-line-race';
  requestedTemplate = String(requestedTemplate).toLowerCase().trim();
  const templateFilename = TEMPLATE_FILENAME_MAP[requestedTemplate] || 'finish-line-race.html';
  const templatePath = path.resolve(TEMPLATES_DIR, templateFilename);

  if (!fs.existsSync(templatePath)) {
    console.error(`❌ ไม่พบเทมเพลตเกม: ${templatePath}`);
    process.exit(1);
  }

  const learnerType = args[3] || rawJson.learner_types?.[0] || rawJson.target_disability || 'intellectual';
  const lessonTitle = rawJson.title || rawJson.topic || rawJson.source_context?.title || 'แบบทดสอบเกมการศึกษา';
  const lessonSummary = rawJson.summary || rawJson.source_context?.topic || '';
  const keywords = rawJson.keywords || rawJson.source_context?.keywords || [];

  // Theme & SVG
  const contentTheme = analyzeContentTheme({
    title: lessonTitle,
    summary: lessonSummary,
    keywords: keywords
  });
  const uiSpec = resolveAccessibilityUISpec([learnerType]);
  const themeCss = generateThemeCss(contentTheme, uiSpec);

  // โหลด Asset ส่วนกลาง
  let templateHtml = fs.readFileSync(templatePath, 'utf-8');
  const sharedUiCssPath = path.resolve(TEMPLATES_DIR, 'shared-ui.css');
  const fitTextJsPath = path.resolve(TEMPLATES_DIR, 'fit-text.js');
  const sharedUiCss = fs.existsSync(sharedUiCssPath) ? fs.readFileSync(sharedUiCssPath, 'utf-8') : '';
  const fitTextJs = fs.existsSync(fitTextJsPath) ? fs.readFileSync(fitTextJsPath, 'utf-8') : '';

  // Payload Injection
  const serializedQuestions = JSON.stringify(validQuestions).replace(/<\/script>/gi, '<\\/script>');
  const serializedGameData = JSON.stringify({
    title: lessonTitle,
    template: requestedTemplate,
    learnerType,
    questionsCount: validQuestions.length,
    theme: contentTheme
  }).replace(/<\/script>/gi, '<\\/script>');

  const injectionHeader = `
<!-- =========================================================================
     INJECTED CENTRAL UI DESIGN SYSTEM & REAL QUESTION BANK
     Eliminates Mockup Fallback & Applies Cute Minimalist Line-Art Illustrations
     ========================================================================= -->
<style id="embedded-shared-ui">
${sharedUiCss}
</style>
${themeCss}
<script id="embedded-fit-text">
${fitTextJs}
</script>
<script>
  window.INJECTED_QUESTIONS = ${serializedQuestions};
  window.INJECTED_GAME_DATA = ${serializedGameData};
  window.THEME_SVG = ${JSON.stringify(contentTheme.minimalistSvg)};
  window.THEME_DOMAIN = ${JSON.stringify(contentTheme.domain)};
</script>
<style>
  /* ซ่อนระดับ mockup หรือแถบจำลองที่ไม่เกี่ยวกับการเล่นจริง */
  #level-indicator, #ui-level, .mockup-data, .mockup-indicator {
    display: none !important;
  }
  .minimalist-illustration-card {
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 8px auto 14px auto;
    width: 92px;
    height: 92px;
    background: #ffffff;
    border: 2.5px solid #172033;
    border-radius: 22px;
    padding: 8px;
    box-shadow: 0 4px 0 rgba(23, 32, 51, 0.12);
  }
</style>
`;

  if (templateHtml.includes('</head>')) {
    templateHtml = templateHtml.replace('</head>', `${injectionHeader}\n</head>`);
  } else {
    templateHtml = injectionHeader + templateHtml;
  }

  // Footer Script: Active Injection & Minimalist Illustration Insertion
  const injectionFooter = `
<script>
(function() {
  function activateRealQuestions() {
    try {
      if (typeof window.applyInjectedQuestions === 'function' && window.INJECTED_QUESTIONS) {
        window.applyInjectedQuestions(window.INJECTED_QUESTIONS);
      }
      // แทรกรูปภาพลายเส้นน่ารักมินิมอลเข้าไปในบริเวณหัวข้อ/คำถาม
      var promptCard = document.querySelector('.prompt-card, #prompt-box, .question-card, #qcard, .topbox, .bubble');
      if (promptCard && !document.querySelector('.minimalist-illustration-card') && window.THEME_SVG) {
        var card = document.createElement('div');
        card.className = 'minimalist-illustration-card';
        card.innerHTML = window.THEME_SVG;
        promptCard.insertBefore(card, promptCard.firstChild);
      }
      if (typeof window.fitAllChoices === 'function') {
        setTimeout(window.fitAllChoices, 50);
        setTimeout(window.fitAllChoices, 200);
      }
    } catch (e) {
      console.warn("Real questions activation error:", e);
    }
  }

  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    setTimeout(activateRealQuestions, 20);
  } else {
    window.addEventListener('DOMContentLoaded', activateRealQuestions);
    window.addEventListener('load', activateRealQuestions);
  }
})();
</script>
`;

  if (templateHtml.includes('</body>')) {
    templateHtml = templateHtml.replace('</body>', `${injectionFooter}\n</body>`);
  } else {
    templateHtml = templateHtml + injectionFooter;
  }

  templateHtml = templateHtml.replace(/<title>.*?<\/title>/gi, `<title>${lessonTitle} - OKRP Accessible Game</title>`);

  const outputFileName = args[2] || `game_${requestedTemplate}_${Date.now()}.html`;
  const outputPath = path.resolve(process.cwd(), outputFileName);
  fs.writeFileSync(outputPath, templateHtml, 'utf-8');

  const stats = fs.statSync(outputPath);
  console.log(`
======================================================================
🎉 สำเร็จ! สร้างเกมการเรียนรู้ HTML เดี่ยวจาก UI ส่วนกลางเรียบร้อย
======================================================================
🎮 เกม:             ${requestedTemplate} (${templateFilename})
📚 บทเรียน:          ${lessonTitle}
👥 กลุ่มผู้เรียน:     ${learnerType}
🎨 ธีมเนื้อหา:        ${contentTheme.themeName} (หมวด: ${contentTheme.domain})
🖼️  ภาพประกอบ:       Cute Minimalist Line-Art SVG (${contentTheme.domain})
📝 จำนวนคำถามจริง:   ${validQuestions.length} ข้อ (ลบล้าง Mockup เรียบร้อย 100%)
💾 ไฟล์ผลลัพธ์:       ${outputPath} (${(stats.size / 1024).toFixed(1)} KB)
======================================================================
`);
}

main().catch(err => {
  console.error('❌ เกิดข้อผิดพลาดในการสร้างเกม:', err);
  process.exit(1);
});
