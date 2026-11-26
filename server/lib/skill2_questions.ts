/**
 * Skill 2: Question Generation & Verification
 * รับ CanonicalSource จาก Skill 1 → สร้าง question-bank.json
 * โดยใช้ LLM สร้างคำถามพร้อม evidence จาก source เท่านั้น
 */

import * as https from 'https';
import * as http from 'http';
import { URL } from 'url';
import type { CanonicalSource } from './skill1_extract.js';

const LLM_BASE = (process.env.OCR_BASE_URL || 'https://tokenmind.pathumma.in.th/v1').replace(/\/$/, '');
const LLM_KEY = process.env.OCR_API_KEY || '';
const LLM_MODEL = process.env.LLM_MODEL || 'ptm-oss-120b';

export interface QuestionItem {
  question_id: string;
  type: 'mcq_single' | 'fill_blank' | 'matching' | 'categorize';
  prompt: string;
  choices?: Array<{ id: string; text: string }>;
  answer: {
    choice_ids?: string[];
    text?: string;
  };
  evidence: Array<{
    segment_id: string;
    quote: string;
    locator: Record<string, unknown>;
  }>;
  language: string;
  derived_from?: string | null;
  verification: {
    status: 'passed' | 'rejected' | 'needs_review' | 'partial' | 'unsupported';
    reason: string;
  };
  // For matching type
  pairs?: Array<{ left: string; right: string }>;
  // For categorize type
  categories?: string[];
  items?: Array<{ text: string; category: string }>;
}

export interface QuestionBank {
  schema_version: '1.0';
  source: {
    source_id: string;
    source_url: string;
    title: string;
    language: string;
  };
  generation: {
    candidate_count: number;
    passed_count: number;
    rejected_count: number;
  };
  questions: QuestionItem[];
  rejected_questions: Array<{ question_id: string; reason: string }>;
  quality: {
    status: 'passed' | 'partial' | 'blocked' | 'unsupported';
    warnings: string[];
    reason?: string;
  };
}

async function callLLM(systemPrompt: string, userContent: string): Promise<string> {
  const payload = JSON.stringify({
    model: LLM_MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userContent },
    ],
    max_tokens: 8192,
    temperature: 0.2,
    response_format: { type: 'json_object' },
  });

  return new Promise((resolve, reject) => {
    const parsed = new URL(`${LLM_BASE}/chat/completions`);
    const lib = parsed.protocol === 'https:' ? https : http;
    const req = lib.request({
      hostname: parsed.hostname,
      port: parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
      path: parsed.pathname + parsed.search,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${LLM_KEY}`,
        'Content-Length': Buffer.byteLength(payload),
      },
      timeout: 120000,
    }, (res) => {
      const chunks: Buffer[] = [];
      res.on('data', (c: Buffer) => chunks.push(c));
      res.on('end', () => {
        try {
          const body = JSON.parse(Buffer.concat(chunks).toString('utf-8'));
          if (body.error) return reject(new Error(body.error.message || JSON.stringify(body.error)));
          resolve(body.choices?.[0]?.message?.content || '{}');
        } catch (e) { reject(e); }
      });
      res.on('error', reject);
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('LLM timeout')); });
    req.write(payload);
    req.end();
  });
}

export async function runSkill2(
  source: CanonicalSource,
  options: { questionTypes?: string[]; targetCount?: number } = {},
  onProgress?: (text: string, pct: number) => void
): Promise<QuestionBank> {
  onProgress?.('กำลังสร้างคลังคำถามจากเนื้อหา...', 10);

  const { questionTypes = ['mcq_single', 'fill_blank', 'matching', 'categorize'], targetCount = 10 } = options;

  // Compress segments for the prompt
  const segmentsSummary = source.extraction.segments.slice(0, 30).map(s =>
    `[${s.segment_id}] ${s.text.slice(0, 300)}`
  ).join('\n');

  const analysisSummary = JSON.stringify({
    topic_title: source.analysis.topic_title,
    facts: source.analysis.facts.slice(0, 20),
    learning_points: source.analysis.learning_points.slice(0, 20),
    keywords: source.analysis.keywords.slice(0, 20),
  }, null, 2);

  const systemPrompt = `คุณเป็น AI ที่สร้างคำถามการเรียนรู้ภาษาไทยตาม Skill 2 (okrp-question-generation-verification)

## กฎสำคัญ:
- ทุกคำถามต้องอ้างอิง segment ที่มีอยู่จริงใน source (ห้ามเพิ่มความรู้นอก source)
- คำถาม mcq_single ต้องมี 3-4 ตัวเลือก
- คำถาม prompt สั้นกระชับ ไม่เกิน 15 คำ
- ตัวเลือก (choices) ต้องสั้น กระชับ เป็นคำเดี่ยวหรือวลีสั้นๆ ไม่เกิน 3-5 คำต่อตัวเลือก (ห้ามเขียนตัวเลือกเป็นประโยคยาวเหยียด เพื่อให้แสดงผลในกรอบประตูเกม Speedy Lane และ UI เกมทุกแบบได้พอดี สวยงาม และไม่ล้นขอบ)
- ตรวจสอบว่าคำตอบถูกอิงจาก evidence จริง

## จำนวนขั้นต่ำ (ล็อก):
- ต้องสร้างอย่างน้อย 5 ข้อ/คู่/รายการต่อเกม (Logic Match = 5 รายการใน 2 หมวดขึ้นไป, Memory Pair = 5 คู่)
- กระจายให้ครอบคลุมต้น กลาง ท้ายเนื้อหา ไม่เกิน 2 ข้อต่อหนึ่งหัวข้อย่อย
- หากแนวคิดที่แตกต่างมีไม่ถึง 5 ให้ทำตามลำดับนี้:
  (ก) ถามแนวคิดเดิมจาก "มุมมองต่างกัน" ได้ไม่เกิน 1 ข้อต่อแนวคิด เช่น ถามความหมาย / ถามหน้าที่ / ถามตัวอย่าง
      โดยทุกข้อต้องมี quote คนละช่วง หรือถามคนละประเด็นของ quote เดียวกัน และห้ามเฉลยหรือตัวเลือกซ้ำกัน
      ข้อที่เพิ่มด้วยวิธีนี้ให้ระบุ "derived_from": "q-00X" (รหัสข้อต้นทาง) เพื่อให้ผู้ตรวจเห็น
  (ข) ถ้ายังไม่ถึง 5 ให้ส่ง quality.status = "partial" พร้อมจำนวนจริงและระบุเหตุผลใน quality.reason
  (ค) ถ้าเกมไม่เหมาะกับเนื้อหา (เช่น ไม่มีคู่ให้จับ) ให้ตอบ quality.status = "unsupported"
- ห้ามเพิ่มจำนวนด้วยการเปลี่ยนถ้อยคำของข้อเดิม ห้ามเติมความรู้นอกต้นฉบับ ห้ามสร้างคู่หรือหมวดเทียม
- ถ้าตัดข้อที่ไม่ผ่านการตรวจแล้วเหลือต่ำกว่า 5 ให้สร้างเพิ่มจนครบ 5 หรือรายงาน partial

ตอบเป็น JSON เท่านั้น:
{
  "schema_version": "1.0",
  "source": {
    "source_id": "<source_id>",
    "source_url": "<url>",
    "title": "<title>",
    "language": "th"
  },
  "generation": {
    "candidate_count": <n>,
    "passed_count": <n>,
    "rejected_count": 0
  },
  "questions": [
    {
      "question_id": "q-001",
      "type": "mcq_single",
      "prompt": "<คำถาม>",
      "choices": [
        {"id": "a", "text": "<ตัวเลือก ก>"},
        {"id": "b", "text": "<ตัวเลือก ข>"},
        {"id": "c", "text": "<ตัวเลือก ค>"}
      ],
      "answer": {"choice_ids": ["a"], "text": "<คำตอบ>"},
      "evidence": [{"segment_id": "s001", "quote": "<ข้อความอ้างอิง>", "locator": {"paragraph": 1}}],
      "language": "th",
      "derived_from": null,
      "verification": {"status": "passed", "reason": "evidence ชัดเจน"}
    }
  ],
  "rejected_questions": [],
  "quality": {"status": "passed", "warnings": []}
}

สร้างให้ครอบคลุมทุกประเภท: ${questionTypes.join(', ')}
สร้างอย่างน้อย 5 ข้อ (เป้าหมาย ${Math.max(5, targetCount)} ข้อ) เฉพาะที่มี evidence ชัดเจน`;

  const userContent = `Source URL: ${source.source.source_url}
Title: ${source.analysis.topic_title}
Source ID: ${source.source.source_id}

=== Segments ===
${segmentsSummary}

=== Analysis ===
${analysisSummary}

สร้างคำถามจากเนื้อหาข้างต้นเท่านั้น`;

  onProgress?.('AI กำลังสร้างคำถามและตรวจสอบ evidence...', 50);
  const llmResponse = await callLLM(systemPrompt, userContent);
  onProgress?.('ตรวจสอบคุณภาพคำถาม...', 85);

  try {
    const result = JSON.parse(llmResponse) as QuestionBank;
    if (!result.questions || !Array.isArray(result.questions)) {
      throw new Error('Missing questions array');
    }

    // Filter to only passed questions
    result.questions = result.questions.filter(q => q.verification?.status === 'passed' || !q.verification);
    result.generation.passed_count = result.questions.length;

    if (result.questions.length === 0) {
      throw new Error('ไม่มีคำถามที่ผ่านการตรวจสอบ กรุณาลองใหม่');
    }

    onProgress?.('สร้างคลังคำถามสำเร็จ', 100);
    return result;
  } catch (e) {
    throw new Error(`Skill 2 error: ${e instanceof Error ? e.message : String(e)}\nResponse: ${llmResponse.slice(0, 500)}`);
  }
}

