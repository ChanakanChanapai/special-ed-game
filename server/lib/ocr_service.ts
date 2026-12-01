import fs from 'fs';
import path from 'path';
import https from 'https';
import http from 'http';
import { URL } from 'url';
import { execFile } from 'child_process';
import dotenv from 'dotenv';

dotenv.config();

function getBaseUrl(): string {
  return (process.env.OCR_BASE_URL || 'https://tokenmind.pathumma.in.th/v1').replace(/["']/g, '').replace(/\/$/, '').trim();
}

function getApiKey(): string {
  return (process.env.OCR_API_KEY || '').replace(/["']/g, '').trim();
}

function getOcrModel(): string {
  return (process.env.OCR_MODEL || 'ocr/olmocr').replace(/["']/g, '').trim();
}

// Path to Python venv in d:\WORK\ptm_ocr\.venv or system python
const PYTHON_VENV_PATH = fs.existsSync('d:/WORK/ptm_ocr/.venv/Scripts/python.exe')
  ? 'd:/WORK/ptm_ocr/.venv/Scripts/python.exe'
  : 'python';
const RUN_OCR_SCRIPT = path.resolve(process.cwd(), 'scripts', 'run_ocr.py');
const EXTRACT_EPUB_SCRIPT = path.resolve(process.cwd(), 'scripts', 'extract_epub.py');

/**
 * สกัดข้อความจากไฟล์ EPUB ผ่าน scripts/extract_epub.py
 */
export async function extractEpubFile(epubPath: string): Promise<string> {
  const pythonExec = fs.existsSync(PYTHON_VENV_PATH) ? PYTHON_VENV_PATH : 'python';

  return new Promise((resolve, reject) => {
    execFile(
      pythonExec,
      [EXTRACT_EPUB_SCRIPT, epubPath],
      { timeout: 60000, maxBuffer: 10 * 1024 * 1024 },
      (error, stdout, stderr) => {
        if (error) {
          console.error('[EPUB Error]', stderr || error.message);
          return reject(new Error(`การสกัดข้อความจาก EPUB ล้มเหลว: ${error.message}`));
        }
        resolve(stdout.trim());
      }
    );
  });
}

/**
 * ส่งภาพ (Buffer) เข้า TokenMind OCR (ocr/olmocr) โดยตรง
 */
export async function ocrImageBuffer(imgBuffer: Buffer, mimeType: string = 'image/jpeg'): Promise<string> {
  const b64 = imgBuffer.toString('base64');
  const apiKey = getApiKey();
  const baseUrl = getBaseUrl();
  const model = getOcrModel();

  const payload = JSON.stringify({
    model,
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: 'กรุณาอ่านข้อความทั้งหมดในภาพนี้ออกมาเป็นภาษาไทยให้ครบถ้วนและถูกต้อง (OCR):' },
          { type: 'image_url', image_url: { url: `data:${mimeType};base64,${b64}` } }
        ]
      }
    ],
    max_tokens: 4096,
    temperature: 0.1
  });

  return new Promise((resolve, reject) => {
    try {
      const parsed = new URL(`${baseUrl}/chat/completions`);
      const client = parsed.protocol === 'https:' ? https : http;

      const req = client.request({
        hostname: parsed.hostname,
        port: parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
        path: parsed.pathname + parsed.search,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
          'Content-Length': Buffer.byteLength(payload)
        },
        timeout: 90000
      }, (res) => {
        const chunks: Buffer[] = [];
        res.on('data', c => chunks.push(c));
        res.on('end', () => {
          try {
            const body = JSON.parse(Buffer.concat(chunks).toString('utf-8'));
            if (body.error) {
              return reject(new Error(body.error.message || JSON.stringify(body.error)));
            }
            const text = body.choices?.[0]?.message?.content || '';
            resolve(text.trim());
          } catch (err: any) {
            reject(new Error(`Failed to parse OCR response: ${err?.message || err}`));
          }
        });
        res.on('error', reject);
      });

      req.on('error', reject);
      req.on('timeout', () => {
        req.destroy();
        reject(new Error('OCR request timed out (90s)'));
      });

      req.write(payload);
      req.end();
    } catch (err: any) {
      reject(err);
    }
  });
}

/**
 * รัน OCR บนไฟล์ PDF ผ่าน scripts/run_ocr.py
 */
export async function ocrPdfFile(pdfPath: string): Promise<string> {
  const outputDir = path.resolve(process.cwd(), 'output');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const pythonExec = fs.existsSync(PYTHON_VENV_PATH) ? PYTHON_VENV_PATH : 'python';

  return new Promise((resolve, reject) => {
    execFile(
      pythonExec,
      [RUN_OCR_SCRIPT, pdfPath, '-o', outputDir, '--keep-pdf'],
      { timeout: 180000 },
      (error, stdout, stderr) => {
        if (error) {
          console.error('[OCR Error]', stderr || error.message);
          return reject(new Error(`OCR PDF ล้มเหลว: ${error.message}`));
        }

        const stem = path.basename(pdfPath, path.extname(pdfPath));
        const jsonlPath = path.join(outputDir, `${stem}.jsonl`);

        if (!fs.existsSync(jsonlPath)) {
          return resolve(stdout);
        }

        try {
          const lines = fs.readFileSync(jsonlPath, 'utf-8').split('\n').filter(Boolean);
          const fullText = lines.map(line => {
            const parsed = JSON.parse(line);
            return parsed.text || '';
          }).join('\n\n');

          resolve(fullText);
        } catch (e: any) {
          resolve(stdout);
        }
      }
    );
  });
}

/**
 * ดาวน์โหลดไฟล์ต้นฉบับจาก OKRP และประมวลผล OCR
 * GET /v1/api/web-okrp/view/file/{fileId}
 */
export async function fetchAndOcrOkrpFile(fileId: string, mimeTypeHint: string = ''): Promise<string> {
  const fileUrl = `https://www.okrp.in.th/web-okrp-backend/v1/api/web-okrp/view/file/${fileId}`;

  return new Promise((resolve, reject) => {
    const req = https.get(fileUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      },
      timeout: 60000
    }, (res) => {
      if (res.statusCode && res.statusCode >= 400) {
        return reject(new Error(`HTTP ${res.statusCode} เมื่อดาวน์โหลดไฟล์ ${fileId}`));
      }

      const chunks: Buffer[] = [];
      res.on('data', c => chunks.push(c));
      res.on('end', async () => {
        try {
          const buf = Buffer.concat(chunks);
          const contentType = res.headers['content-type'] || mimeTypeHint || '';

          if (contentType.includes('epub') || mimeTypeHint.includes('epub')) {
            console.log(`[Content Extractor] กำลังสกัดเนื้อหาจากไฟล์ EPUB จาก OKRP (${fileId})...`);
            const tempDir = path.resolve(process.cwd(), 'uploads');
            const tempEpub = path.join(tempDir, `okrp_${fileId}.epub`);
            fs.writeFileSync(tempEpub, buf);
            const epubResult = await extractEpubFile(tempEpub);
            return resolve(epubResult);
          } else if (contentType.includes('image') || mimeTypeHint.includes('image')) {
            console.log(`[OCR] กำลังทำ OCR ไฟล์รูปภาพจาก OKRP (${fileId})...`);
            const ocrResult = await ocrImageBuffer(buf, contentType || 'image/jpeg');
            return resolve(ocrResult);
          } else if (contentType.includes('pdf') || mimeTypeHint.includes('pdf') || buf.slice(0, 4).toString() === '%PDF') {
            console.log(`[OCR] กำลังทำ OCR ไฟล์ PDF จาก OKRP (${fileId})...`);
            const tempDir = path.resolve(process.cwd(), 'uploads');
            const tempPdf = path.join(tempDir, `okrp_${fileId}.pdf`);
            fs.writeFileSync(tempPdf, buf);
            const ocrResult = await ocrPdfFile(tempPdf);
            return resolve(ocrResult);
          } else {
            // Text or other format
            resolve(buf.toString('utf-8'));
          }
        } catch (err) {
          reject(err);
        }
      });
      res.on('error', reject);
    }).on('error', reject);
  });
}

