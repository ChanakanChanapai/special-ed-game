import fs from 'fs';
import path from 'path';
import https from 'https';
import http from 'http';
import { URL } from 'url';
import dotenv from 'dotenv';

dotenv.config();

function getBaseUrl(): string {
  return (process.env.OCR_BASE_URL || 'https://tokenmind.pathumma.in.th/v1').replace(/\/$/, '');
}

function getApiKey(): string {
  return process.env.OCR_API_KEY || '';
}

function getLlmModel(): string {
  return process.env.LLM_MODEL || 'ptm-oss-120b';
}

// Absolute paths to existing Skill markdown files in .agents/skills/
const SKILLS_DIR = path.resolve(process.cwd(), '.agents', 'skills');
const SKILL_EXTRACTION_PATH = path.join(SKILLS_DIR, 'extraction-analysis', 'SKILL.md');
const SKILL_QUESTION_PATH = path.join(SKILLS_DIR, 'okrp-question-generation-verification', 'SKILL.md');
const SKILL_TEMPLATE_PATH = path.join(SKILLS_DIR, 'accessible-game-template-generator', 'SKILL.md');

/**
 * Load system prompt directly from .agents/skills/<name>/SKILL.md
 */
export function loadSkillPrompt(skillName: 'extraction' | 'question' | 'template'): string {
  let targetPath = '';
  if (skillName === 'extraction') targetPath = SKILL_EXTRACTION_PATH;
  else if (skillName === 'question') targetPath = SKILL_QUESTION_PATH;
  else if (skillName === 'template') targetPath = SKILL_TEMPLATE_PATH;

  if (!fs.existsSync(targetPath)) {
    throw new Error(`ไม่พบไฟล์ SKILL.md ที่: ${targetPath}`);
  }

  const rawContent = fs.readFileSync(targetPath, 'utf-8');
  // Return content as system prompt (strip YAML frontmatter if present)
  return rawContent.replace(/^---[\s\S]*?---\n/, '').trim();
}

/**
 * Clean Markdown backticks if model wrapped JSON in ```json ... ```
 */
function cleanJsonOutput(text: string): string {
  const trimmed = text.trim();
  const match = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return match ? match[1].trim() : trimmed;
}

/**
 * Low-level LLM Caller using TokenMind / OpenAI compatible chat completion endpoint.
 * Enforces JSON response format.
 */
export async function callLLM(systemPrompt: string, userPrompt: string): Promise<string> {
  const apiKey = getApiKey();
  const baseUrl = getBaseUrl();
  const model = getLlmModel();

  if (!apiKey) {
    throw new Error('ไม่พบ OCR_API_KEY ในระบบ กรุณาตรวจสอบการตั้งค่าในไฟล์ .env');
  }

  const payload = JSON.stringify({
    model,
    messages: [
      { role: 'system', content: `${systemPrompt}\n\nIMPORTANT: ตอบกลับเป็น JSON object เท่านั้น ห้ามใส่ข้อความอธิบายใดๆ นอกเหนือจาก JSON` },
      { role: 'user', content: userPrompt }
    ],
    max_tokens: 8192,
    temperature: 0.1,
    response_format: { type: 'json_object' }
  });

  return new Promise((resolve, reject) => {
    try {
      const parsed = new URL(`${baseUrl}/chat/completions`);
      const lib = parsed.protocol === 'https:' ? https : http;

      const req = lib.request({
        hostname: parsed.hostname,
        port: parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
        path: parsed.pathname + parsed.search,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
          'Content-Length': Buffer.byteLength(payload)
        },
        timeout: 120000
      }, (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (chunk: Buffer) => chunks.push(chunk));
        res.on('end', () => {
          try {
            const rawBody = Buffer.concat(chunks).toString('utf-8');
            const body = JSON.parse(rawBody);
            if (body.error) {
              const errMsg = body.error.message || JSON.stringify(body.error);
              return reject(new Error(`TokenMind LLM Error: ${errMsg}`));
            }
            const content = body.choices?.[0]?.message?.content || '{}';
            resolve(cleanJsonOutput(content));
          } catch (err: any) {
            reject(new Error(`Failed to parse LLM response: ${err?.message || err}`));
          }
        });
        res.on('error', (err) => reject(new Error(`LLM connection error: ${err.message}`)));
      });

      req.on('error', (err) => reject(new Error(`LLM request failed: ${err.message}`)));
      req.on('timeout', () => {
        req.destroy();
        reject(new Error('LLM request timed out (120s)'));
      });

      req.write(payload);
      req.end();
    } catch (err: any) {
      reject(new Error(`Invalid LLM endpoint URL: ${err?.message || err}`));
    }
  });
}

/**
 * Step 2 Runner:
 * 1. โหลด prompt จาก .agents/skills/extraction-analysis/SKILL.md เพื่อวิเคราะห์เนื้อหา
 * 2. โหลด prompt จาก .agents/skills/okrp-question-generation-verification/SKILL.md เพื่อสร้างคำถามและตรวจสอบ
 * คืนค่า JSON ตาม schema ที่กำหนด
 */
export async function generateQuestionBankFromSkill(params: {
  rawContent: string;
  sourceUrl?: string;
  disabilityType: string;
  gameTemplate: string;
  onProgress?: (message: string, percent: number) => void;
}): Promise<any> {
  const { rawContent, sourceUrl = 'direct-input', disabilityType, gameTemplate, onProgress } = params;

  // 1. เรียกโมเดลวิเคราะห์เนื้อหาด้วย Skill 1 (.agents/skills/extraction-analysis/SKILL.md)
  onProgress?.('AI กำลังวิเคราะห์แก่นความรู้ คำสำคัญ และโครงสร้างบทเรียน...', 60);
  const skill1Prompt = loadSkillPrompt('extraction');
  const extractionUserPrompt = `แหล่งข้อมูล: ${sourceUrl}
เนื้อหาที่ถอดได้:
${rawContent.slice(0, 25000)}

จงสกัด canonical source และวิเคราะห์โครงสร้างเนื้อหาตามข้อกำหนดใน SKILL.md อย่างเคร่งครัด
และตอบกลับเป็น JSON ตาม schema ที่กำหนดเท่านั้น`;

  const extractionJsonStr = await callLLM(skill1Prompt, extractionUserPrompt);
  let extractionResult: any;
  try {
    extractionResult = JSON.parse(extractionJsonStr);
  } catch (e) {
    throw new Error('Skill 1 (extraction) คืนค่าไม่ใช่ JSON ที่ถูกต้อง');
  }

  // 2. เรียกโมเดลสร้างคำถามและตรวจทานด้วย Skill 2 (.agents/skills/okrp-question-generation-verification/SKILL.md)
  onProgress?.('AI กำลังสร้างชุดคำถามสำหรับผู้เรียนพิเศษ และตรวจสอบความถูกต้องตามหลักฐาน...', 80);
  const skill2Prompt = loadSkillPrompt('question');
  const questionUserPrompt = `ประเภทผู้เรียนเป้าหมาย: ${disabilityType}
เทมเพลตที่เลือกเบื้องต้น: ${gameTemplate}
Canonical Source จาก Skill 1:
${JSON.stringify(extractionResult, null, 2)}

จงวิเคราะห์เนื้อหาและสร้าง Question Bank v2.0 ตามข้อกำหนดใน SKILL.md โดยละเอียด:
1. ประเมินเนื้อหาใน content_assessment พร้อมระบุ recommended_templates (พร้อมเหตุผลที่แนะนำ) และ unsupported_templates
2. สร้างชุดคำถาม game_question_sets สำหรับเกมทั้ง 7 รูปแบบ (หรือเท่าที่หลักฐานรองรับ)
3. ตรวจสอบให้ข้อคำถามที่มีหลักฐานยืนยันตรงกับต้นฉบับได้สถานะ "passed" ใน ready_questions
ตอบกลับเป็น JSON question-bank ตาม schema v2.0 ใน SKILL.md เท่านั้น`;

  const questionJsonStr = await callLLM(skill2Prompt, questionUserPrompt);
  let questionBankResult: any;
  try {
    questionBankResult = JSON.parse(questionJsonStr);
  } catch (e) {
    throw new Error('Skill 2 (question-verification) คืนค่าไม่ใช่ JSON ที่ถูกต้อง');
  }

  onProgress?.('ตรวจสอบคำถามและคัดกรองข้อที่ผ่านเกณฑ์เรียบร้อย', 95);

  return {
    extraction: extractionResult,
    questionBank: questionBankResult
  };
}
