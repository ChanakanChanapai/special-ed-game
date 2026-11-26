import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { generateQuestionBankFromSkill } from './lib/skill_runner.js';
import { runSkill3Bridge } from './lib/skill3_assemble.js';
import { resolveContentFromUrl } from './lib/content_fetcher.js';
import { 
  analyzeContentTheme, 
  resolveAccessibilityUISpec, 
  applyThemeGuardrails, 
  generateThemeCss 
} from '../shared/themeAdapter.ts';

dotenv.config();

export const app = express();

// Support JSON payloads up to 50MB (handles base64 uploaded files cleanly)
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Serve template HTML files for in-browser preview / iframe testing
app.use('/template', express.static(path.resolve(process.cwd(), '.agents/template')));
app.use('/.agents/template', express.static(path.resolve(process.cwd(), '.agents/template')));
app.use('/.agents', express.static(path.resolve(process.cwd(), '.agents')));
app.use('/templates', express.static(path.resolve(process.cwd(), '.agents/skills/accessible-game-template-generator/templates')));

// Temp storage folder for uploaded files
const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

export interface GenerateRequestBody {
  file?: {
    name: string;
    type?: string;
    base64: string;
  };
  sourceUrl?: string;
  textContent?: string;
  disabilityType: string;
  gameTemplate: string;
}

const TEMPLATE_FILE_MAP: Record<string, string> = {
  // Frontend IDs from gameService / UI (Direct mapping to high-fidelity showcase templates)
  'subway_runner': 'subway-correct-lane.html',
  'fishing': 'fishing-correct-answer.html',
  'wave_play_ar_world': 'wave_play_ar_world.html',
  'whack_a_mole': 'wave_play_ar_world.html',
  'categorize': 'categorize.html',
  'race_finish': 'finish-line-race.html',
  'card_matching': 'memory-card-matching.html',
  'fill_in_blank': 'fill-blank.html',

  // Canonical kebab-case & aliases
  'finish-line-race': 'finish-line-race.html',
  'fishing-correct-answer': 'fishing-correct-answer.html',
  'wave-play-ar-world': 'wave_play_ar_world.html',
  'wave-play': 'wave_play_ar_world.html',
  'mole-audio-2choice': 'wave_play_ar_world.html',
  'fill-blank': 'fill-blank.html',
  'memory-card-matching': 'memory-card-matching.html',
  'categorize_intellectual': 'categorize.html',
  'subway-correct-lane': 'subway-correct-lane.html',

  // Skill 2 aliases
  'vision_audio_mole': 'wave_play_ar_world.html',
  'fill_blank_reading_writing': 'fill-blank.html',
  'memory_card_matching': 'memory-card-matching.html',
  'finish_line_body': 'finish-line-race.html',
  'subway_correct_lane_adhd': 'subway-correct-lane.html',
  'fishing_correct_answer_autism': 'fishing-correct-answer.html'
};

function buildGameHtml(
  gameTemplate: string,
  title: string,
  questions: any[],
  disabilityType: string,
  extractionOrContext?: any
): string {
  // 1. Resolve Theme & Accessibility Spec
  const topicTitle = extractionOrContext?.analysis?.topic_title || extractionOrContext?.title || title || 'บทเรียนการศึกษา';
  const shortSummary = extractionOrContext?.analysis?.short_summary || extractionOrContext?.summary || '';
  const keywords = extractionOrContext?.analysis?.keywords || extractionOrContext?.keywords || [];

  const contentTheme = analyzeContentTheme({
    title: topicTitle,
    summary: shortSummary,
    keywords
  });
  const uiSpec = resolveAccessibilityUISpec(disabilityType ? [disabilityType] : ['intellectual']);
  const guardedTheme = applyThemeGuardrails(contentTheme, uiSpec);
  const themeCss = generateThemeCss(guardedTheme, uiSpec);

  const templateFileName = TEMPLATE_FILE_MAP[gameTemplate] || `${gameTemplate}.html`;
  if (templateFileName) {
    // Try .agents/template first (rich showcase templates)
    let templatePath = path.resolve(process.cwd(), '.agents/template', templateFileName);
    if (!fs.existsSync(templatePath)) {
      templatePath = path.resolve(process.cwd(), '.agents/skills/accessible-game-template-generator/templates', templateFileName);
    }

    if (fs.existsSync(templatePath)) {
      try {
        let htmlContent = fs.readFileSync(templatePath, 'utf-8');
        const serializedQuestions = JSON.stringify(questions).replace(/</g, '\\u003c');
        const serializedGameData = JSON.stringify({
          title,
          template: gameTemplate,
          disabilityType,
          questions,
          theme: guardedTheme,
          uiSpec
        }).replace(/</g, '\\u003c');

        const injectionScript = `
  <script>
    window.INJECTED_GAME_DATA = ${serializedGameData};
    window.INJECTED_QUESTIONS = ${serializedQuestions};
  </script>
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

        if (htmlContent.includes('</head>')) {
          htmlContent = htmlContent.replace('</head>', `${injectionScript}\n</head>`);
        } else {
          htmlContent = injectionScript + htmlContent;
        }

        if (title) {
          htmlContent = htmlContent.replace(/<title>.*?<\/title>/i, `<title>${title}</title>`);
        }

        return htmlContent;
      } catch (err) {
        console.warn(`[TemplateLoader] Failed to read template ${templateFileName}, falling back:`, err);
      }
    }
  }

  // Fallback to solid standard accessible 4-choice HTML
  return buildFourChoiceGameHtml(title, questions, disabilityType);
}

/**
 * เทมเพลตเกม 4 ตัวเลือกแบบ Standalone Accessible HTML
 * เสียบ JSON คำถามที่ผ่านการตรวจ PASS เข้าไป
 * ไม่ให้โมเดลเขียน HTML เองเด็ดขาด
 */
function buildFourChoiceGameHtml(title: string, questions: any[], disabilityType: string): string {
  const serializedQuestions = JSON.stringify(questions).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title || 'เกมการศึกษา 4 ตัวเลือก'}</title>
  <style>
    :root {
      --bg: #f8fafc;
      --card-bg: #ffffff;
      --text: #0f172a;
      --primary: #0284c7;
      --border: #e2e8f0;
      --success: #16a34a;
      --error: #dc2626;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Noto Sans Thai', system-ui, sans-serif; }
    body { background: var(--bg); color: var(--text); padding: 16px; min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; }
    .container { width: 100%; max-width: 640px; background: var(--card-bg); border: 2px solid var(--border); border-radius: 16px; padding: 24px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid var(--border); padding-bottom: 12px; margin-bottom: 16px; }
    .title { font-size: 1.15rem; font-weight: 700; color: #0284c7; }
    .badge { font-size: 0.75rem; background: #e0f2fe; color: #0369a1; padding: 4px 8px; border-radius: 6px; font-weight: 600; }
    .prompt-box { background: #f1f5f9; border: 2px solid #cbd5e1; border-radius: 12px; padding: 18px; text-align: center; margin-bottom: 20px; font-size: 1.1rem; font-weight: 600; line-height: 1.6; }
    .options-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 20px; }
    .btn-opt { background: #ffffff; border: 2px solid #cbd5e1; border-radius: 12px; padding: 14px; font-size: 1rem; font-weight: 600; cursor: pointer; text-align: left; display: flex; align-items: center; gap: 10px; transition: all 0.15s ease; color: #1e293b; }
    .btn-opt:hover, .btn-opt:focus { border-color: var(--primary); background: #f0f9ff; outline: none; }
    .btn-opt .num { width: 30px; height: 30px; border-radius: 8px; background: #e2e8f0; display: inline-flex; align-items: center; justify-content: center; font-weight: bold; color: #0284c7; shrink: 0; }
    .footer { display: flex; justify-content: space-between; align-items: center; font-size: 0.85rem; color: #64748b; }
    .feedback { text-align: center; font-weight: bold; margin-bottom: 12px; min-height: 24px; }
    .success { color: var(--success); }
    .error { color: var(--error); }
    .summary-card { text-align: center; padding: 20px 0; }
    .btn-restart { background: #0284c7; color: white; border: none; border-radius: 8px; padding: 10px 20px; font-weight: bold; cursor: pointer; margin-top: 16px; font-size: 1rem; }
    @media (max-width: 540px) { .options-grid { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <div class="container" id="game-card">
    <div class="header">
      <div class="title" id="game-title">${title}</div>
      <div class="badge" id="disability-badge">${disabilityType}</div>
    </div>
    <div class="prompt-box" id="prompt-box">กำลังโหลดคำถาม...</div>
    <div class="feedback" id="feedback"></div>
    <div class="options-grid" id="options-grid"></div>
    <div class="footer">
      <span id="progress-text">ข้อที่ 1 / 1</span>
      <span id="score-text">คะแนน: 0</span>
    </div>
  </div>

  <script>
    const questions = ${serializedQuestions};
    let currentIdx = 0;
    let score = 0;

    function renderQuestion() {
      if (!questions || questions.length === 0) {
        document.getElementById('prompt-box').textContent = 'ไม่พบคำถามที่ผ่านเกณฑ์';
        return;
      }
      if (currentIdx >= questions.length) {
        showSummary();
        return;
      }

      const q = questions[currentIdx];
      document.getElementById('prompt-box').textContent = q.prompt;
      document.getElementById('progress-text').textContent = 'ข้อที่ ' + (currentIdx + 1) + ' / ' + questions.length;
      document.getElementById('feedback').textContent = '';
      
      const grid = document.getElementById('options-grid');
      grid.innerHTML = '';

      const choices = q.choices || [];
      choices.forEach((c, idx) => {
        const btn = document.createElement('button');
        btn.className = 'btn-opt';
        btn.innerHTML = '<span class="num">' + (idx + 1) + '</span><span>' + c.text + '</span>';
        btn.onclick = () => checkAnswer(c.id, q);
        grid.appendChild(btn);
      });
    }

    function checkAnswer(chosenId, q) {
      const correctIds = q.answer?.choice_ids || [];
      const isCorrect = correctIds.includes(chosenId);
      const fb = document.getElementById('feedback');

      if (isCorrect) {
        score++;
        fb.className = 'feedback success';
        fb.textContent = '✅ ถูกต้องยอดเยี่ยมมาก!';
        document.getElementById('score-text').textContent = 'คะแนน: ' + score;
        setTimeout(() => {
          currentIdx++;
          renderQuestion();
        }, 1200);
      } else {
        fb.className = 'feedback error';
        fb.textContent = '❌ ยังไม่ใช่นะครับ ลองคิดดูอีกครั้ง';
      }
    }

    function showSummary() {
      const card = document.getElementById('game-card');
      card.innerHTML = '<div class="summary-card"><h2>🎉 เล่นเกมจบแล้วครับ!</h2><p style="margin: 12px 0; font-size: 1.2rem;">ได้คะแนน ' + score + ' จาก ' + questions.length + ' คะแนน</p><button class="btn-restart" onclick="restart()">เล่นใหม่อีกครั้ง</button></div>';
    }

    function restart() {
      location.reload();
    }

    window.onload = renderQuestion;
  </script>
</body>
</html>`;
}

/**
 * TEMPLATE RULES & DESCRIPTIONS
 */
export const TEMPLATE_RULES_MAP: Record<string, { name: string; targetGroup: string; rules: string }> = {
  subway_runner: {
    name: 'เกมวิ่งไปทางที่ถูกต้อง subway surfer (Speedy Lane: Right Way Runner)',
    targetGroup: 'สมาธิสั้น/พฤติกรรม',
    rules: 'รูปแบบ 1 คำถาม 3 ตัวเลือก สำหรับ 3 เลนวิ่ง เพื่อให้ผู้เรียนสลับเลนเข้าประตูคำตอบที่ถูกต้อง ตัวเลือกสั้นกระชับ อ่านเร็ว ฝึกสมาธิและการตอบสนองอย่างรอบคอบ'
  },
  card_matching: {
    name: 'เกมจับคู่แผ่นป้าย (Memory Pair)',
    targetGroup: 'ด้านการได้ยิน',
    rules: 'รูปแบบเปิดแผ่นป้ายจับคู่ เน้นคู่คำศัพท์กับความหมายหรือภาพสัมพันธ์ สื่อสารด้วยภาพ 100% (Visual-First) เล่นและเข้าใจได้โดยไม่ต้องพึ่งพาเสียง'
  },
  wave_play_ar_world: {
    name: 'Wave & Play: AR World',
    targetGroup: 'ด้านการมองเห็น',
    rules: 'รูปแบบ 2 ตัวเลือก ซ้าย/ขวา ใช้กล้องจับท่าทางมือยกตอบ หรือใช้เสียงนำทาง (Audio Script) คอนทราสต์สูงพิเศษ'
  },
  whack_a_mole: {
    name: 'Wave & Play: AR World',
    targetGroup: 'ด้านการมองเห็น',
    rules: 'รูปแบบ 2 ตัวเลือก ซ้าย/ขวา ใช้กล้องจับท่าทางมือยกตอบ หรือใช้เสียงนำทาง (Audio Script) คอนทราสต์สูงพิเศษ'
  },
  categorize: {
    name: 'เกมจัดหมวดหมู่สิ่งของ (Logic Match: Categorize & Win)',
    targetGroup: 'ด้านสติปัญญา',
    rules: 'รูปแบบจำแนกสิ่งของหรือคำศัพท์ลงใน 2 กล่องหมวดหมู่ที่ถูกต้อง กติกาเรียบง่าย ชัดเจน เริ่มต้นที่ 2 หมวดหมู่'
  },
  race_finish: {
    name: 'เกมตอบคำถามเข้าเส้นชัย (Step & Run: Finish Line Trivia)',
    targetGroup: 'ด้านร่างกาย/เคลื่อนไหว',
    rules: 'รูปแบบตอบคำถามสะสมก้าวขับเคลื่อนตัวละครเข้าสู่เส้นชัย ปุ่มใหญ่พิเศษ แตะแทนลาก รองรับการควบคุมด้วยสวิตช์เดี่ยว (Single Switch)'
  },
  fill_in_blank: {
    name: 'เกมเติมคำในช่องว่าง (Little Writer: Fill the Blanks)',
    targetGroup: 'อ่านเขียน (LD)',
    rules: 'รูปแบบประโยคเว้นช่องว่าง ___ ให้ผู้เรียนเลือกคำศัพท์ที่ถูกต้องมาเติมให้สมบูรณ์ ตัวหนังสือขนาดใหญ่ ฟอนต์อ่านง่าย ระยะบรรทัดกว้าง'
  },
  fishing: {
    name: 'เกมตกปลา (Hook & Catch: Matching Fish)',
    targetGroup: 'ออทิสติก',
    rules: 'รูปแบบ 2-3 ตัวเลือกคำตอบบนตัวปลา หย่อนเบ็ดตกปลาตัวที่ถูกต้อง บรรยากาศสงบ ผ่อนคลาย ไม่มีการกดดันเรื่องเวลา ลดสิ่งเร้าฉูดฉาด'
  }
};

/**
 * Endpoint POST /api/extract
 * สเต็ป 1: ดึงและถอดเนื้อหาบทเรียนจากลิงก์ OKRP เพื่อแสดงเนื้อหาให้ผู้ใช้ตรวจสอบก่อน
 */
app.post('/api/extract', async (req: Request, res: Response) => {
  const isStream = req.headers.accept?.includes('text/event-stream');

  const sendEvent = (step: string, message: string, percent: number, extra: any = {}) => {
    if (isStream && !res.writableEnded) {
      res.write(`data: ${JSON.stringify({ step, message, percent, ...extra })}\n\n`);
    }
  };

  if (isStream) {
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();
  }

  try {
    const { sourceUrl, textContent, file } = req.body;
    if (!sourceUrl && !textContent && !file) {
      throw new Error('กรุณาระบุลิงก์ OKRP, ข้อความเนื้อหา หรืออัปโหลดไฟล์');
    }

    let extractedText = textContent || '';
    let title = 'สื่อการเรียนรู้ OKRP';
    let metadata: any = null;

    if (file && file.base64) {
      title = file.name ? file.name.replace(/\.[^/.]+$/, '') : 'เอกสารบทเรียน';
      sendEvent('file', `กำลังอ่านไฟล์: ${file.name}...`, 15);
      const cleanBase64 = file.base64.replace(/^data:.*?;base64,/, '');
      const buffer = Buffer.from(cleanBase64, 'base64');
      const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      const savedPath = path.join(UPLOAD_DIR, safeName);
      fs.writeFileSync(savedPath, buffer);

      if (file.name.endsWith('.txt') || file.name.endsWith('.md') || file.name.endsWith('.json')) {
        extractedText = buffer.toString('utf-8');
      } else if (file.name.toLowerCase().endsWith('.epub')) {
        sendEvent('epub', `กำลังสกัดข้อความจาก e-Book (EPUB): ${file.name}...`, 25);
        const { extractEpubFile } = await import('./lib/ocr_service.js');
        extractedText = await extractEpubFile(savedPath);
      } else if (file.name.toLowerCase().endsWith('.pdf')) {
        sendEvent('ocr', `กำลังสกัดข้อความและ OCR เอกสาร PDF: ${file.name}...`, 25);
        const { ocrPdfFile } = await import('./lib/ocr_service.js');
        extractedText = await ocrPdfFile(savedPath);
      } else {
        sendEvent('ocr', `กำลังทำ OCR รูปภาพ: ${file.name}...`, 25);
        const { ocrImageBuffer } = await import('./lib/ocr_service.js');
        extractedText = await ocrImageBuffer(buffer, file.type || 'image/jpeg');
      }
    } else if (sourceUrl) {
      sendEvent('fetch', 'กำลังเชื่อมต่อไปยังคลังความรู้ OKRP...', 15);
      if (sourceUrl.toLowerCase().includes('okrp.in.th')) {
        const { fetchOkrpContent } = await import('./lib/content_fetcher.js');
        const okrpData = await fetchOkrpContent(sourceUrl, (msg, pct) => {
          sendEvent('fetch', msg, pct);
        });
        extractedText = okrpData.contentText;
        title = okrpData.title;
        metadata = okrpData.metadata;
      } else {
        const { fetchHttpText } = await import('./lib/content_fetcher.js');
        extractedText = await fetchHttpText(sourceUrl);
      }
    } else if (textContent) {
      sendEvent('text', 'กำลังประมวลผลข้อความเนื้อหา...', 20);
      title = 'เนื้อหาบทเรียนที่ระบุ';
    }

    // ทำความสะอาดเนื้อหาให้เหลือเฉพาะตัวเนื้อหาบทเรียนเพียวๆ ไร้แท็ก HTML และขยะระบบ
    const { cleanExtractedContent } = await import('./lib/content_fetcher.js');
    extractedText = cleanExtractedContent(extractedText);

    sendEvent('summary', 'กำลังประมวลผลและสรุปใจความสำคัญของบทเรียน...', 70);

    let summaryText = '';
    let keyPoints: string[] = [];

    try {
      const { callLLM } = await import('./lib/skill_runner.js');
      const summaryPrompt = `วิเคราะห์เนื้อหาบทเรียนต่อไปนี้:
ชื่อเรื่อง: ${title}
เนื้อหา:
${extractedText.slice(0, 3500)}

จงตอบเป็น JSON เท่านั้น:
{
  "title": "${title}",
  "objective": "สรุปใจความสำคัญของบทเรียนใน 1-2 ประโยค",
  "key_points": ["จุดสำคัญที่ 1", "จุดสำคัญที่ 2", "จุดสำคัญที่ 3", "จุดสำคัญที่ 4"],
  "content_length": "medium"
}`;
      const llmRes = await callLLM('You are an educational curriculum analyzer for accessible learning.', summaryPrompt);
      const parsed = JSON.parse(llmRes);
      summaryText = parsed.objective || `เรียนรู้เกี่ยวกับ ${title}`;
      keyPoints = parsed.key_points || [];
    } catch {
      summaryText = `เรียนรู้สาระสำคัญเกี่ยวกับ ${title}`;
      keyPoints = [
        `ทำความเข้าใจความหมายและแนวคิดหลักของ ${title}`,
        'ฝึกทักษะการสังเกตและจำแนกข้อมูล',
        'นำความรู้ไปประยุกต์ใช้ในการเล่นเกมการศึกษา'
      ];
    }

    // Extract keywords, levels, categories from metadata if present
    const keywords: string[] = [];
    if (metadata && Array.isArray(metadata.mediaKeyword)) {
      for (const k of metadata.mediaKeyword) {
        if (k?.keyword?.name) keywords.push(k.keyword.name);
      }
    }
    const categories: string[] = [];
    if (metadata && Array.isArray(metadata.mediaCategory)) {
      for (const c of metadata.mediaCategory) {
        if (c?.contentCategory?.name) categories.push(c.contentCategory.name);
      }
    }
    const levels: string[] = [];
    if (metadata && Array.isArray(metadata.mediaLevel)) {
      for (const l of metadata.mediaLevel) {
        if (l?.classLevel?.name) levels.push(l.classLevel.name);
      }
    }

    const lessonData = {
      id: metadata?.id || `lesson-${Date.now()}`,
      title,
      objective: summaryText,
      sourceUrl: sourceUrl || 'direct-text',
      sourceType: 'pdf',
      rawContent: extractedText,
      keywords,
      categories,
      target_levels: levels,
      key_points: keyPoints,
      items: [] // Initially no questions yet
    };

    sendEvent('done', 'ถอดเนื้อหาบทเรียนสำเร็จ!', 100, { data: { lesson: lessonData } });
    if (isStream) return res.end();
    return res.status(200).json({ status: 'success', data: { lesson: lessonData } });
  } catch (err: any) {
    const errorMsg = err?.message || 'เกิดข้อผิดพลาดในการถอดเนื้อหา';
    if (isStream) {
      sendEvent('error', errorMsg, 0, { error: errorMsg });
      return res.end();
    }
    return res.status(500).json({ error: errorMsg });
  }
});

/**
 * Endpoint POST /api/render-game-html
 * สเต็ป 3: สร้างและประกอบ HTML เกมสมจริงจากเทมเพลตต้นแบบ (.agents/template/)
 * พร้อมฝังคำถามที่ปรับแต่งแล้วลงในเกม
 */
app.post('/api/render-game-html', (req: Request, res: Response) => {
  try {
    const { 
      templateId = 'categorize', 
      title = 'เกมการเรียนรู้', 
      questions = [], 
      disabilityType = 'intellectual',
      sourceContext
    } = req.body;
    const html = buildGameHtml(templateId, title, questions, disabilityType, sourceContext);
    return res.json({ success: true, html });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err?.message || 'Failed to render game HTML' });
  }
});

/**
 * Endpoint POST /api/generate-questions
 * สเต็ป 2: สร้างรายการคำถามตามเทมเพลตเกมที่เลือกและกติกาเฉพาะของเกมนั้น
 */
app.post('/api/generate-questions', async (req: Request, res: Response) => {
  const isStream = req.headers.accept?.includes('text/event-stream');

  const sendEvent = (step: string, message: string, percent: number, extra: any = {}) => {
    if (isStream && !res.writableEnded) {
      res.write(`data: ${JSON.stringify({ step, message, percent, ...extra })}\n\n`);
    }
  };

  if (isStream) {
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();
  }

  try {
    const { lesson, disabilityType = 'intellectual', gameTemplate = 'subway_runner' } = req.body;
    if (!lesson) {
      throw new Error('ไม่พบข้อมูลบทเรียน (lesson) สำหรับการสร้างคำถาม');
    }

    const templateMeta = TEMPLATE_RULES_MAP[gameTemplate] || TEMPLATE_RULES_MAP.subway_runner;
    sendEvent('generate', `กำลังสร้างคำถามตามกติกา "${templateMeta.name}"...`, 20);

    const rawText = lesson.rawContent || lesson.objective || lesson.title;
    const { callLLM } = await import('./lib/skill_runner.js');

    let templateSpecificPrompt = '';
    if (gameTemplate === 'subway_runner') {
      templateSpecificPrompt = `สร้างคำถามสำหรับเกม "เกมวิ่งไปทางที่ถูกต้อง subway surfer (Speedy Lane: Right Way Runner)" จำนวน 4 ข้อ
กติกา: แต่ละข้อต้องมี 1 คำถามสั้น และ "ตัวเลือก 3 ข้อ" ( choices มี 3 ตัวเลือก id: "1", "2", "3") โดยมี 1 ข้อที่ถูกต้อง
JSON schema แต่ละข้อ:
{
  "id": "q1",
  "title": "คำถามสั้นกระชับ",
  "description": "คำอธิบายสั้น",
  "category": "fact",
  "choices": [
    {"id": "1", "text": "ตัวเลือกลู่ที่ 1"},
    {"id": "2", "text": "ตัวเลือกลู่ที่ 2"},
    {"id": "3", "text": "ตัวเลือกลู่ที่ 3"}
  ],
  "correctChoiceId": "1"
}`;
    } else if (gameTemplate === 'card_matching') {
      templateSpecificPrompt = `สร้างชุดคู่แผ่นป้ายสำหรับเกม "เกมจับคู่แผ่นป้าย (Memory Pair)" จำนวน 4-6 คู่
กติกาสำคัญ:
1. แต่ละคู่ ให้ระบุ "คำศัพท์/คำสั้นๆ" ใน title และ left.text (แผ่นป้าย A) และ "ความหมาย/คำคู่กัน" ใน description และ right.text (แผ่นป้าย B)
2. ห้ามสร้างตัวเลือกหลอก (choices) เพราะเป็นเกมเปิดแผ่นป้ายจับคู่ 2 ใบ
JSON schema แต่ละคู่ในฟิลด์ questions:
{
  "id": "pair-1",
  "title": "มวล",
  "description": "ปริมาณเนื้อสารทั้งหมดในวัตถุ",
  "category": "vocab",
  "left": {"text": "มวล"},
  "right": {"text": "ปริมาณเนื้อสารทั้งหมดในวัตถุ"},
  "pairs": [
    {"pair_id": "p1", "left": {"text": "มวล"}, "right": {"text": "ปริมาณเนื้อสารทั้งหมดในวัตถุ"}}
  ]
}`;
    } else if (gameTemplate === 'whack_a_mole' || gameTemplate === 'wave_play_ar_world' || gameTemplate === 'mole-audio-2choice') {
      templateSpecificPrompt = `สร้างคำถามสำหรับเกม "Wave & Play: AR World" จำนวน 4 ข้อ
กติกา: แต่ละข้อมี 2 ตัวเลือก ซ้าย/ขวา พร้อม audio script สำหรับอ่านนำทาง และรองรับท่าทางยกมือซ้าย/ขวา
JSON schema แต่ละข้อ:
{
  "id": "wave-1",
  "title": "คำถามฟังเสียง/ยกมือซ้ายขวา",
  "description": "ยกมือซ้ายสำหรับ... หรือยกมือขวาสำหรับ...",
  "category": "fact",
  "choices": [
    {"id": "left", "text": "ตัวเลือกซ้าย"},
    {"id": "right", "text": "ตัวเลือกขวา"}
  ],
  "correctChoiceId": "left"
}`;
    } else if (gameTemplate === 'categorize') {
      templateSpecificPrompt = `สร้างรายการจัดหมวดหมู่สำหรับเกม "เกมจัดหมวดหมู่สิ่งของ (Logic Match: Categorize & Win)" จำนวน 4-6 ข้อ
กติกาสำคัญ:
1. แต่ละข้อ ให้ระบุ "คำศัพท์, ข้อความ, หรือสิ่งของสั้นๆ" ที่ต้องการให้ผู้เรียนลากไปจัดหมวดในฟิลด์ "title" (เช่น "always", "yesterday", "The earth orbits the sun")
2. ห้ามสร้างประโยคคำถามซ้อน เช่น "Which category does..." หรือ "What category is..." ในฟิลด์ title โดยเด็ดขาด ให้ใส่เฉพาะตัวสิ่งของ/คำศัพท์ที่จะให้ผู้เรียนจัดหมวดเท่านั้น
3. ระบุชื่อหมวดหมู่ใน choices และเลือกหมวดที่ถูกต้องใน correctChoiceId
JSON schema แต่ละข้อ:
{
  "id": "cat-1",
  "title": "always",
  "category": "situation",
  "choices": [
    {"id": "cat_1", "text": "Frequency adverb"},
    {"id": "cat_2", "text": "Time expression"}
  ],
  "correctChoiceId": "cat_1"
}`;
    } else if (gameTemplate === 'race_finish') {
      templateSpecificPrompt = `สร้างคำถามสำหรับเกม "เกมตอบคำถามเข้าเส้นชัย (Step & Run: Finish Line Trivia)" จำนวน 4-5 ข้อ
กติกา: แต่ละข้อเป็นคำถามความรู้จากบทเรียน พร้อมตัวเลือก 3 ข้อ โดยมี 1 ข้อที่ถูกต้อง
JSON schema แต่ละข้อ:
{
  "id": "rf-1",
  "title": "ใน Present Simple Tense เมื่อประธานเป็น He, She, It ต้องเปลี่ยนรูปกริยาอย่างไร?",
  "category": "fact",
  "choices": [
    {"id": "1", "text": "Add -s or -es to the verb", "isCorrect": true},
    {"id": "2", "text": "Add -ed to the verb"},
    {"id": "3", "text": "Use base form"}
  ],
  "correctChoiceId": "1"
}`;
    } else if (gameTemplate === 'fill_in_blank') {
      templateSpecificPrompt = `สร้างคำถามสำหรับเกม "เกมเติมคำในช่องว่าง (Little Writer: Fill the Blanks)" จำนวน 4 ข้อ
กติกาสำคัญ:
1. ประโยคใน "title" ต้องมีช่องว่าง ___ และต้อง "สั้นกระชับมาก" ความยาวเพียง 4-8 คำ (ไม่เกิน 40-50 ตัวอักษร) เพื่อให้พอดีกับกรอบหน้าจอและอ่านง่ายสำหรับเด็ก LD เช่น "The earth ___ the sun." หรือ "A dog ___ bark." ห้ามสร้างประโยคยาวเกิน 1 บรรทัดเด็ดขาด
2. ตัวเลือกใน "choices" ต้องเป็นคำเดี่ยวสั้นๆ 1 คำเท่านั้น (เช่น "orbits", "orbit", "orbited") เพื่อให้พอดีกับกรอบปุ่ม
3. "missingLetterWord" ต้องเป็นคำตอบเดี่ยวที่นำมาเติมในช่องว่าง ___
JSON schema แต่ละข้อ:
{
  "id": "fill-1",
  "title": "The earth ___ the sun.",
  "missingLetterWord": "orbits",
  "category": "vocab",
  "choices": [
    {"id": "1", "text": "orbits"},
    {"id": "2", "text": "orbit"},
    {"id": "3", "text": "orbited"}
  ],
  "correctChoiceId": "1"
}`;
    } else {
      templateSpecificPrompt = `สร้างคำถาม 4 ข้อสำหรับเกมการศึกษา ${templateMeta.name}
กติกา: แต่ละข้อมีคำถามและตัวเลือก 3 ข้อ โดยมี 1 ข้อที่ถูกต้อง
JSON schema แต่ละข้อ:
{
  "id": "q1",
  "title": "ข้อใดกล่าวถึงสาระสำคัญในบทเรียนได้ถูกต้อง?",
  "category": "fact",
  "choices": [
    {"id": "1", "text": "ตัวเลือกที่ 1 (ถูกต้อง)"},
    {"id": "2", "text": "ตัวเลือกที่ 2"},
    {"id": "3", "text": "ตัวเลือกที่ 3"}
  ],
  "correctChoiceId": "1"
}`;
    }

    sendEvent('generate', 'AI กำลังออกแบบข้อคำถามและตัวเลือกตามเนื้อหาบทเรียน...', 60);

    const userPrompt = `เนื้อหาบทเรียน: ${lesson.title}
สรุป: ${lesson.objective || ''}
เนื้อหาตัวเต็ม:
${rawText.slice(0, 12000)}

กลุ่มผู้เรียนเป้าหมาย: ${disabilityType}
เทมเพลตเกม: ${templateMeta.name} (${gameTemplate})
${templateSpecificPrompt}

ข้อบังคับสำคัญที่สุดในการสร้างคำถาม:
${gameTemplate === 'categorize'
  ? '1. สำหรับเกมจัดหมวดหมู่ (categorize): ฟิลด์ "title" ต้องเป็น "คำศัพท์ วลี หรือประโยคสั้นๆ" ที่จะนำไปจัดหมวดเท่านั้น ห้ามใส่ประโยคคำถามซ้อน เช่น "Which category...", "What category does..." บนตัวการ์ดเด็ดขาด'
  : gameTemplate === 'card_matching'
  ? '1. สำหรับเกมจับคู่แผ่นป้าย (card_matching): ฟิลด์ "title" และ "left.text" ต้องเป็น "คำศัพท์หรือคำสั้นๆ" (แผ่นป้าย A) และฟิลด์ "description" และ "right.text" เป็นความหมายหรือคำคู่กัน (แผ่นป้าย B) ห้ามสร้างตัวเลือกหลอก 4 ช้อยส์'
  : '1. ฟิลด์ "title" ของทุกข้อ ต้องเป็น "ประโยคคำถามจริงที่ชัดเจนและสมบูรณ์" ที่สัมพันธ์โดยตรงกับตัวเลือกใน choices'}
2. คำตอบที่ถูกต้อง (correctChoiceId) ต้องเป็นคำตอบที่ตอบคำถามใน "title" ได้อย่างถูกต้องแม่นยำ
3. ห้ามใช้คำว่า "คำถามความรู้จากบทเรียน", "คำถามสั้นกระชับ", "ข้อความคำถาม" หรือ placeholder ใดๆ ในฟิลด์ "title" โดยเด็ดขาด
4. หากตัวเลือกใน choices เป็นภาษาอังกฤษ ประโยคคำถามใน "title" สามารถเป็นภาษาอังกฤษหรือภาษาไทยที่เข้าใจง่ายและตรงประเด็น

ตอบกลับเป็น JSON object ในฟิลด์ "questions": [...] เท่านั้น`;

    let generatedQuestions: any[] = [];
    try {
      const llmRes = await callLLM('You are an expert special education game designer. Always output JSON.', userPrompt);
      const parsed = JSON.parse(llmRes);
      if (Array.isArray(parsed.questions) && parsed.questions.length > 0) {
        generatedQuestions = parsed.questions;
      } else if (Array.isArray(parsed)) {
        generatedQuestions = parsed;
      }

      // Sanitize generic placeholder titles or categorize titles
      for (const q of generatedQuestions) {
        if (gameTemplate === 'categorize' && q.title) {
          // Clean up if LLM accidentally prefixed with meta-question
          const quoteMatch = q.title.match(/(?:word|sentence|phrase|item)?\s*["']([^"']+)["']/i);
          if (quoteMatch && quoteMatch[1]) {
            q.title = quoteMatch[1];
          } else {
            q.title = q.title.replace(/^(?:Which|What)\s+category\s+(?:best\s+describes|does)?\s*(?:the\s+(?:word|sentence|phrase)\s*)?/i, '')
                             .replace(/\s+belong\s+to\??$/i, '')
                             .replace(/\??$/, '').trim();
          }
          continue;
        }

        const titleStr = (q.title || '').trim();
        const isGeneric = !titleStr ||
          titleStr === 'คำถามความรู้จากบทเรียน' ||
          titleStr === 'คำถามสั้นกระชับ' ||
          titleStr === 'ข้อความคำถาม' ||
          titleStr === 'ข้อความประโยคคำถามจริง' ||
          titleStr.startsWith('คำถามข้อที่');

        if (isGeneric && q.choices && q.choices.length > 0) {
          const correctChoice = q.choices.find((c: any) => c.id === q.correctChoiceId) || q.choices[0];
          const text = correctChoice?.text || '';
          const lower = text.toLowerCase();

          if (lower.includes('he, she, it') && (lower.includes('-s') || lower.includes('verb'))) {
            q.title = 'In Present Simple tense, what rule applies to verbs with he, she, or it?';
          } else if (/[a-zA-Z]/.test(text) && !/[\u0E00-\u0E7F]/.test(text)) {
            q.title = `Which of the following is correct regarding: "${text.slice(0, 45)}"?`;
          } else if (text) {
            q.title = `ข้อใดกล่าวถึง "${text.slice(0, 35)}" ได้ถูกต้องที่สุด?`;
          }
        }
      }

      // Shorten fill-in-the-blank sentences so they fit comfortably in card frames
      if (gameTemplate === 'fill_in_blank') {
        for (const q of generatedQuestions) {
          if (q.title && q.title.includes('___') && q.title.length > 50) {
            const parts = q.title.split('___');
            const before = parts[0].trim();
            let after = parts.slice(1).join('___').trim();
            if (after.length > 25) {
              const match = after.match(/^(.*?)(?:,|\.|\bat\b|\bwith\b|\bbecause\b|\bwhich\b|\bwhen\b|\bin order\b)/i);
              if (match && match[1].trim().length >= 3) {
                after = match[1].trim() + '.';
              } else {
                const words = after.split(' ');
                if (words.length > 4) {
                  after = words.slice(0, 4).join(' ') + '.';
                }
              }
            }
            q.title = `${before} ___ ${after}`.replace(/\s+/g, ' ').replace(/\.\./g, '.');
          }
        }
      }
    } catch (llmErr) {
      console.warn('[Question Generator] LLM generation error, using rule-based generator:', llmErr);
    }

    // Fallback if LLM generated empty list: Build solid template-based questions from lesson keypoints
    if (generatedQuestions.length === 0) {
      const points = lesson.key_points && lesson.key_points.length > 0
        ? lesson.key_points
        : [`ทำความเข้าใจเกี่ยวกับ ${lesson.title}`, 'ข้อเท็จจริงสำคัญในบทเรียน', 'การนำไปปฏิบัติ'];

      if (gameTemplate === 'card_matching') {
        generatedQuestions = [
          {
            id: 'match-1',
            title: `จับคู่คำศัพท์และสาระสำคัญของ ${lesson.title}`,
            category: 'vocab',
            pairs: points.slice(0, 4).map((p: string, idx: number) => ({
              pair_id: `p-${idx + 1}`,
              left: { text: `สาระที่ ${idx + 1}` },
              right: { text: p }
            }))
          }
        ];
      } else if (gameTemplate === 'subway_runner') {
        generatedQuestions = points.slice(0, 4).map((p: string, idx: number) => ({
          id: `subway-${idx + 1}`,
          title: `จากบทเรียน ${lesson.title}: ข้อใดกล่าวถึงสาระที่ ${idx + 1} ได้ถูกต้อง?`,
          description: 'เลือกเลนที่มีคำตอบถูกต้อง',
          category: 'fact',
          choices: [
            { id: '1', text: p },
            { id: '2', text: `ข้อมูลที่ไม่ตรงกับสาระที่ ${idx + 1}` },
            { id: '3', text: 'ข้อมูลคาดเดาอื่น' }
          ],
          correctChoiceId: '1'
        }));
      } else if (gameTemplate === 'fill_in_blank') {
        generatedQuestions = points.slice(0, 4).map((p: string, idx: number) => {
          const words = p.split(' ');
          const targetWord = words[words.length - 1] || 'สาระสำคัญ';
          return {
            id: `fill-${idx + 1}`,
            title: `สาระที่ ${idx + 1}: ${p.replace(targetWord, '___')}`,
            missingLetterWord: targetWord,
            category: 'vocab',
            choices: [
              { id: '1', text: targetWord },
              { id: '2', text: 'ตัวเลือกอื่น' },
              { id: '3', text: 'ข้อความหลอก' }
            ],
            correctChoiceId: '1'
          };
        });
      } else {
        generatedQuestions = points.slice(0, 4).map((p: string, idx: number) => ({
          id: `q-${idx + 1}`,
          title: `เกี่ยวกับ ${lesson.title}: ข้อใดคือสาระสำคัญของข้อที่ ${idx + 1}?`,
          category: 'fact',
          choices: [
            { id: '1', text: p },
            { id: '2', text: 'คำตอบที่ไม่สอดคล้อง' },
            { id: '3', text: 'คำตอบที่คลาดเคลื่อน' }
          ],
          correctChoiceId: '1'
        }));
      }
    }

    // Shuffle choices for each question so the correct answer is in a random position
    for (const q of generatedQuestions) {
      if (Array.isArray(q.choices) && q.choices.length > 1) {
        for (let i = q.choices.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [q.choices[i], q.choices[j]] = [q.choices[j], q.choices[i]];
        }
      }
    }

    sendEvent('done', 'สร้างรายการคำถามสำเร็จ!', 100, {
      data: {
        gameTemplate,
        templateName: templateMeta.name,
        templateRules: templateMeta.rules,
        questions: generatedQuestions
      }
    });

    if (isStream) return res.end();
    return res.status(200).json({
      status: 'success',
      data: {
        gameTemplate,
        templateName: templateMeta.name,
        templateRules: templateMeta.rules,
        questions: generatedQuestions
      }
    });
  } catch (err: any) {
    const errorMsg = err?.message || 'เกิดข้อผิดพลาดในการสร้างคำถาม';
    if (isStream) {
      sendEvent('error', errorMsg, 0, { error: errorMsg });
      return res.end();
    }
    return res.status(500).json({ error: errorMsg });
  }
});

/**
 * Endpoint POST /api/generate-question-title
 * รับชุดตัวเลือก (choices) และตัวเลือกที่ถูกต้อง เพื่อวิเคราะห์และสร้างประโยคคำถามที่ตรงกับตัวเลือก
 */
app.post('/api/generate-question-title', async (req: Request, res: Response) => {
  try {
    const { choices = [], correctChoiceId } = req.body;
    if (!choices || choices.length === 0) {
      return res.status(400).json({ error: 'ไม่พบตัวเลือกคำตอบ' });
    }

    const correctChoice = choices.find((c: any) => c.id === correctChoiceId) || choices[0];
    const correctText = (correctChoice?.text || '').trim();
    const otherChoices = choices
      .filter((c: any) => c.id !== correctChoice?.id)
      .map((c: any) => (c.text || '').trim())
      .filter(Boolean);

    const lower = correctText.toLowerCase();

    // Fast heuristic match for grammar/verb subject agreement
    if (lower.includes('he, she, it') && (lower.includes('-s') || lower.includes('verb'))) {
      return res.json({
        success: true,
        question: 'ใน Present Simple Tense เมื่อประธานเป็น He, She, It กริยาต้องเปลี่ยนรูปอย่างไร?',
        questionEng: 'In the Present Simple tense, what is the rule for verbs when the subject is he, she, or it?'
      });
    }

    // Call LLM for smart contextual question generation
    const { callLLM } = await import('./lib/skill_runner.js');
    const prompt = `You are an expert test & quiz designer for accessible learning games.
Given these choices where one is the correct answer:
- CORRECT ANSWER: "${correctText}"
- OTHER OPTIONS: ${otherChoices.map((t: string) => `"${t}"`).join(', ')}

Your task: Generate ONE concise, clear question prompt that directly leads to the correct answer.
- If choices are in English, the question should be in English (or Thai if testing English grammar in Thai curriculum).
- If choices are in Thai, the question must be in Thai.
- Do NOT use generic placeholder phrases like "คำถามความรู้จากบทเรียน" or "ข้อใดถูกต้อง".

Output JSON format only:
{
  "question": "Your generated question prompt here"
}`;

    const llmRes = await callLLM('You generate high quality test questions from choices. Output JSON only.', prompt);
    const parsed = JSON.parse(llmRes);
    const question = parsed.question || parsed.title;

    if (question && question.trim().length > 5) {
      return res.json({ success: true, question: question.trim() });
    }

    throw new Error('LLM did not return a valid question');
  } catch (err: any) {
    // Intelligent fallback heuristic
    const { choices = [], correctChoiceId } = req.body;
    const correctChoice = choices.find((c: any) => c.id === correctChoiceId) || choices[0];
    const text = (correctChoice?.text || '').trim();
    const lower = text.toLowerCase();

    let fallbackQuestion = 'ข้อใดกล่าวถึงสาระสำคัญได้ถูกต้อง?';
    if (lower.includes('he, she, it') && (lower.includes('-s') || lower.includes('verb'))) {
      fallbackQuestion = 'ใน Present Simple Tense เมื่อประธานเป็น He, She, It กริยาต้องเปลี่ยนรูปอย่างไร?';
    } else if (/[a-zA-Z]/.test(text) && !/[\u0E00-\u0E7F]/.test(text)) {
      fallbackQuestion = `Which of the following is correct regarding "${text.slice(0, 40)}"?`;
    } else if (text) {
      fallbackQuestion = `ข้อใดกล่าวถึง "${text.slice(0, 30)}" ได้ถูกต้องที่สุด?`;
    }

    return res.json({ success: true, question: fallbackQuestion });
  }
});

/**
 * Endpoint POST /api/generate
 * ดำเนินการครบ 4 ขั้นตอน:
 * 1) รับข้อมูล
 * 2) รันโมเดลด้วย SKILL.md ใน .agents/skills/
 * 3) ตรวจ schema และสถานะ PASS/REVIEW/FAIL แล้วคัดเฉพาะข้อ PASS
 * 4) เสียบเข้าเทมเพลตเกม 4 ตัวเลือก เสิร์ฟให้หน้าระบบนำไปแสดงใน iframe sandbox
 */
app.post('/api/generate', async (req: Request<{}, {}, GenerateRequestBody>, res: Response) => {
  const isStream = req.headers.accept?.includes('text/event-stream');

  const sendEvent = (step: string, message: string, percent: number, extra: any = {}) => {
    if (isStream && !res.writableEnded) {
      res.write(`data: ${JSON.stringify({ step, message, percent, ...extra })}\n\n`);
    }
  };

  if (isStream) {
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();
  }

  try {
    const { file, sourceUrl, textContent, disabilityType, gameTemplate } = req.body;

    if (!disabilityType) {
      if (isStream) {
        sendEvent('error', 'Missing required field: disabilityType', 0, { error: 'Missing required field: disabilityType' });
        return res.end();
      }
      return res.status(400).json({ error: 'Missing required field: disabilityType' });
    }
    if (!gameTemplate) {
      if (isStream) {
        sendEvent('error', 'Missing required field: gameTemplate', 0, { error: 'Missing required field: gameTemplate' });
        return res.end();
      }
      return res.status(400).json({ error: 'Missing required field: gameTemplate' });
    }
    if (!file && !sourceUrl && !textContent) {
      if (isStream) {
        sendEvent('error', 'Please provide an uploaded file, sourceUrl, or textContent', 0, { error: 'Please provide an uploaded file, sourceUrl, or textContent' });
        return res.end();
      }
      return res.status(400).json({ error: 'Please provide an uploaded file, sourceUrl, or textContent' });
    }

    let extractedText = textContent || '';

    // Step 1: จัดการไฟล์ที่อัปโหลด หรือ URL
    if (file && file.base64) {
      sendEvent('file', `กำลังอ่านไฟล์: ${file.name}...`, 15);
      const cleanBase64 = file.base64.replace(/^data:.*?;base64,/, '');
      const buffer = Buffer.from(cleanBase64, 'base64');
      const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      const savedPath = path.join(UPLOAD_DIR, safeName);
      fs.writeFileSync(savedPath, buffer);

      if (file.name.endsWith('.txt') || file.name.endsWith('.md') || file.name.endsWith('.json')) {
        extractedText = buffer.toString('utf-8');
      } else if (file.name.toLowerCase().endsWith('.pdf')) {
        sendEvent('ocr', `กำลังทำ OCR เอกสาร PDF: ${file.name}...`, 25);
        console.log(`[Upload] กำลังทำ OCR บนไฟล์ PDF: ${file.name}...`);
        const { ocrPdfFile } = await import('./lib/ocr_service.js');
        extractedText = await ocrPdfFile(savedPath);
      } else {
        sendEvent('ocr', `กำลังทำ OCR รูปภาพ: ${file.name}...`, 25);
        console.log(`[Upload] กำลังทำ OCR บนไฟล์รูปภาพ: ${file.name}...`);
        const { ocrImageBuffer } = await import('./lib/ocr_service.js');
        extractedText = await ocrImageBuffer(buffer, file.type || 'image/jpeg');
      }
    } else if (sourceUrl && !extractedText) {
      sendEvent('fetch', 'กำลังเชื่อมต่อไปยังคลังความรู้ OKRP...', 10);
      // ดึงเนื้อหาจริงจาก URL พร้อม realtime progress
      extractedText = await resolveContentFromUrl(sourceUrl, (msg, pct) => {
        sendEvent('fetch', msg, pct);
      });
    }

    // คลีนเนื้อหาให้บริสุทธิ์ก่อนส่งเข้า Skill
    const { cleanExtractedContent: cleanContent } = await import('./lib/content_fetcher.js');
    extractedText = cleanContent(extractedText);

    // Step 2: เรียกใช้โมเดลด้วย SKILL.md เป็น System Prompt โดยตรง
    const skillResult = await generateQuestionBankFromSkill({
      rawContent: extractedText,
      sourceUrl,
      disabilityType,
      gameTemplate,
      onProgress: (msg, pct) => {
        sendEvent('ai', msg, pct);
      }
    });

    const { extraction, questionBank } = skillResult;
    let allQuestions: any[] = questionBank?.questions || [];

    // รองรับโครงสร้าง v2.0 จาก OKRP Question Generation SKILL.md
    if (Array.isArray(questionBank?.game_question_sets)) {
      for (const set of questionBank.game_question_sets) {
        if (Array.isArray(set.ready_questions) && set.ready_questions.length > 0) {
          allQuestions.push(...set.ready_questions);
        }
      }
    }

    // Step 3: ตรวจสอบ schema และกรองเฉพาะข้อที่มีสถานะ passed เท่านั้น
    const passedQuestions = allQuestions.filter(q => {
      const status = (q.verification?.status || q.status || 'passed').toLowerCase();
      const hasPrompt = Boolean(
        q.prompt || q.question || q.short_question || q.clear_question || q.sentence_with_blank || (q.pairs && q.pairs.length > 0)
      );

      return (status === 'passed' || status === 'pass') && hasPrompt;
    });

    if (passedQuestions.length === 0) {
      const errorMsg = 'เนื้อหาบทเรียนนี้ยังไม่สามารถสร้างคำถามที่ผ่านเกณฑ์การตรวจสอบเนื้อหาได้ กรุณาตรวจสอบว่าสื่อมีข้อความหรือเอกสารบทเรียนที่เพียงพอ';
      if (isStream) {
        sendEvent('error', errorMsg, 0, {
          error: errorMsg,
          totalCandidates: allQuestions.length,
          rejected: questionBank?.rejected_questions || []
        });
        return res.end();
      }
      return res.status(422).json({
        error: errorMsg,
        totalCandidates: allQuestions.length,
        rejected: questionBank?.rejected_questions || []
      });
    }

    sendEvent('assemble', 'กำลังประกอบโครงสร้างเกมและเปิดฟีเจอร์การเข้าถึง...', 96);

    // Step 4: เสียบ JSON เข้าเทมเพลตเกม และสร้าง ExtractedLesson (สถาปัตยกรรม 3 ชั้น)
    const gameTitle = extraction?.analysis?.topic_title || questionBank?.source?.title || 'แบบทดสอบการเรียนรู้';
    const gameHtml = buildGameHtml(gameTemplate, gameTitle, passedQuestions, disabilityType, extraction);

    // สร้าง lesson data เข้ากับโครงสร้าง React App พร้อมข้อมูลการแนะนำเกม
    const lesson = runSkill3Bridge(
      {
        ...questionBank,
        questions: passedQuestions
      },
      extraction,
      gameTemplate,
      disabilityType
    );

    const successData = {
      title: gameTitle,
      totalQuestions: passedQuestions.length,
      passedQuestions,
      gameHtml, // สำหรับแสดงใน iframe sandbox
      theme: lesson.theme,
      uiSpec: lesson.uiSpec,
      lesson    // สำหรับ React state
    };

    if (isStream) {
      sendEvent('done', 'ถอดเนื้อหาและสร้างคำถามสำเร็จ!', 100, {
        data: successData
      });
      return res.end();
    }

    return res.status(200).json({
      status: 'success',
      data: successData
    });

  } catch (error: any) {
    console.error('Error in /api/generate:', error);
    const errorMsg = error?.message || 'เกิดข้อผิดพลาดในการประมวลผล';
    if (isStream) {
      sendEvent('error', errorMsg, 0, {
        error: errorMsg,
        details: error?.stack || String(error)
      });
      return res.end();
    }
    return res.status(500).json({
      error: errorMsg,
      details: error?.stack || String(error)
    });
  }
});

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    serverTime: new Date().toISOString()
  });
});

export default app;
