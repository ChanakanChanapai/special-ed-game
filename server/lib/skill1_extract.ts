/**
 * Skill 1: Content Extraction & Analysis
 * เรียก LLM ผ่าน OpenAI-compatible API เพื่อ:
 * 1. ดาวน์โหลดและถอดเนื้อหาจาก URL (PDF/webpage/video)
 * 2. วิเคราะห์โครงสร้างเนื้อหา สร้าง canonical source
 */

import * as https from 'https';
import * as http from 'http';
import { URL } from 'url';

const LLM_BASE = (process.env.OCR_BASE_URL || 'https://tokenmind.pathumma.in.th/v1').replace(/\/$/, '');
const LLM_KEY = process.env.OCR_API_KEY || '';
const LLM_MODEL = process.env.LLM_MODEL || 'ptm-oss-120b';

export interface CanonicalSource {
  schema_version: '1.0';
  status: 'complete' | 'partial' | 'blocked';
  source: {
    source_id: string;
    source_url: string;
    title_original: string;
    source_type: 'pdf' | 'video' | 'audio' | 'webpage';
    language: string;
    page_count?: number;
  };
  extraction: {
    method: string;
    segments: Array<{
      segment_id: string;
      locator: Record<string, unknown>;
      text: string;
      normalized_text?: string;
      extraction_method: string;
      confidence: number;
    }>;
    warnings: string[];
  };
  analysis: {
    topic_title: string;
    title_source: string;
    short_summary: string;
    main_topics: Array<{ title: string; evidence_segment_ids: string[] }>;
    keywords: Array<{ term: string; evidence_segment_ids: string[] }>;
    facts: Array<{ text: string; evidence_segment_ids: string[] }>;
    learning_points: Array<{ text: string; evidence_segment_ids: string[] }>;
    uncertainties: string[];
  };
  quality: {
    passed: string[];
    warnings: string[];
    failed: string[];
  };
}

async function fetchText(targetUrl: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const parsed = new URL(targetUrl);
    const lib = parsed.protocol === 'https:' ? https : http;
    const req = lib.get(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Tonhom-Bot/1.0)',
        'Accept': 'text/html,application/xhtml+xml,application/pdf,*/*',
      },
      timeout: 30000,
    }, (res) => {
      const chunks: Buffer[] = [];
      res.on('data', (c: Buffer) => chunks.push(c));
      res.on('end', () => {
        const buf = Buffer.concat(chunks);
        // For PDFs, return base64; for text just return as string
        const ct = res.headers['content-type'] || '';
        if (ct.includes('pdf') || targetUrl.toLowerCase().endsWith('.pdf')) {
          resolve(`[PDF_BASE64:${buf.toString('base64')}]`);
        } else {
          resolve(buf.toString('utf-8').slice(0, 50000)); // limit to 50k chars
        }
      });
      res.on('error', reject);
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('Fetch timeout')); });
  });
}

async function callLLM(systemPrompt: string, userContent: string): Promise<string> {
  const payload = JSON.stringify({
    model: LLM_MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userContent },
    ],
    max_tokens: 8192,
    temperature: 0.1,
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
        } catch (e) {
          reject(e);
        }
      });
      res.on('error', reject);
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('LLM timeout')); });
    req.write(payload);
    req.end();
  });
}

export async function runSkill1(sourceUrl: string, onProgress?: (text: string, pct: number) => void): Promise<CanonicalSource> {
  onProgress?.('กำลังดึงเนื้อหาจาก URL...', 10);

  let rawContent: string;
  try {
    rawContent = await fetchText(sourceUrl);
  } catch (err) {
    throw new Error(`ไม่สามารถดึงเนื้อหาจาก URL ได้: ${err instanceof Error ? err.message : String(err)}`);
  }

  onProgress?.('กำลังวิเคราะห์เนื้อหาด้วย AI...', 40);

  const systemPrompt = `คุณเป็น AI ที่ถอดและวิเคราะห์เนื้อหาการเรียนการสอนภาษาไทย
ทำตาม Skill 1 (okrp-source-extraction-analysis):
1. ถอดข้อความและสร้าง segments
2. วิเคราะห์โครงสร้าง: topic_title, short_summary, main_topics, keywords, facts, learning_points
3. ตอบเป็น JSON ตาม schema ที่กำหนด

ตอบเป็น JSON เท่านั้น ตาม schema:
{
  "schema_version": "1.0",
  "status": "complete",
  "source": {
    "source_id": "src-<timestamp>",
    "source_url": "<url>",
    "title_original": "<ชื่อเรื่อง>",
    "source_type": "pdf|webpage|video",
    "language": "th",
    "page_count": <number>
  },
  "extraction": {
    "method": "webpage-text|pdf-text",
    "segments": [
      {"segment_id": "s001", "locator": {"paragraph": 1}, "text": "<ข้อความต้นฉบับ>", "extraction_method": "text", "confidence": 0.95}
    ],
    "warnings": []
  },
  "analysis": {
    "topic_title": "<ชื่อหัวข้อ>",
    "title_source": "document_title",
    "short_summary": "<สรุป 2-5 ประโยค>",
    "main_topics": [{"title": "<หัวข้อหลัก>", "evidence_segment_ids": ["s001"]}],
    "keywords": [{"term": "<คำสำคัญ>", "evidence_segment_ids": ["s001"]}],
    "facts": [{"text": "<ข้อเท็จจริง>", "evidence_segment_ids": ["s001"]}],
    "learning_points": [{"text": "<สิ่งที่ควรเรียน>", "evidence_segment_ids": ["s001"]}],
    "uncertainties": []
  },
  "quality": {"passed": ["segments_extracted", "analysis_complete"], "warnings": [], "failed": []}
}`;

  const userContent = rawContent.startsWith('[PDF_BASE64:')
    ? `URL: ${sourceUrl}\n\nเนื้อหาเป็น PDF (base64) — ถอดและวิเคราะห์เนื้อหาการศึกษาที่อยู่ในเอกสาร\n\nData: ${rawContent.slice(0, 20000)}`
    : `URL: ${sourceUrl}\n\nเนื้อหาที่ดึงได้:\n${rawContent}`;

  const llmResponse = await callLLM(systemPrompt, userContent);
  onProgress?.('กำลังตรวจสอบคุณภาพการถอดเนื้อหา...', 80);

  try {
    const result = JSON.parse(llmResponse) as CanonicalSource;
    // Ensure required fields exist
    if (!result.source) throw new Error('Missing source field');
    if (!result.extraction?.segments) throw new Error('Missing extraction segments');
    if (!result.analysis?.learning_points) throw new Error('Missing analysis');

    result.source.source_url = sourceUrl;
    if (!result.source.source_id) result.source.source_id = `src-${Date.now()}`;
    onProgress?.('ถอดเนื้อหาสำเร็จ', 100);
    return result;
  } catch (e) {
    throw new Error(`LLM ตอบกลับไม่ถูก format: ${e instanceof Error ? e.message : String(e)}\nResponse: ${llmResponse.slice(0, 500)}`);
  }
}

