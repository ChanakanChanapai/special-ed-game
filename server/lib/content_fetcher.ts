import https from 'https';
import http from 'http';
import { URL } from 'url';
import { fetchAndOcrOkrpFile } from './ocr_service.js';

interface FetchOptions {
  headers?: Record<string, string>;
  timeoutMs?: number;
}

export async function fetchHttpText(targetUrl: string, options: FetchOptions = {}): Promise<string> {
  const { headers = {}, timeoutMs = 25000 } = options;

  return new Promise((resolve, reject) => {
    try {
      const parsed = new URL(targetUrl);
      const client = parsed.protocol === 'https:' ? https : http;

      const req = client.get(targetUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/json,*/*',
          ...headers
        },
        timeout: timeoutMs
      }, (res) => {
        if (res.statusCode && [301, 302, 307, 308].includes(res.statusCode) && res.headers.location) {
          const redirectUrl = new URL(res.headers.location, targetUrl).toString();
          return fetchHttpText(redirectUrl, options).then(resolve).catch(reject);
        }

        if (res.statusCode && res.statusCode >= 400) {
          return reject(new Error(`HTTP ${res.statusCode}: ${res.statusMessage || 'Request failed'}`));
        }

        const chunks: Buffer[] = [];
        res.on('data', (c: Buffer) => chunks.push(c));
        res.on('end', () => {
          const buf = Buffer.concat(chunks);
          resolve(buf.toString('utf-8'));
        });
        res.on('error', reject);
      });

      req.on('error', (err) => reject(new Error(`การเชื่อมต่อไปยัง ${parsed.hostname} ล้มเหลว: ${err.message}`)));
      req.on('timeout', () => {
        req.destroy();
        reject(new Error(`หมดเวลาการเชื่อมต่อ (Timeout ${timeoutMs}ms) ไปยัง ${targetUrl}`));
      });
    } catch (err: any) {
      reject(new Error(`URL ไม่ถูกต้อง: ${err?.message || err}`));
    }
  });
}

/**
 * ฟังก์ชันทำความสะอาดข้อความเนื้อหาบทเรียน (Clean Extracted Content)
 * - ล้างแท็ก HTML ทั้งหมด (<!DOCTYPE>, <html>, <p>, <span> ฯลฯ)
 * - ถอดรหัส HTML entities (&#160;, &nbsp;, &amp; ฯลฯ)
 * - ตัดหัวข้อ Metadata ระบบ เช่น [ชื่อสื่อการเรียนรู้], [ไฟล์ต้นฉบับ] ออก
 * - จัดการช่องไฟ (Whitespace) ให้อ่านง่าย สะอาดตา เฉพาะเนื้อหาแท้จริง
 */
export function cleanExtractedContent(text: string): string {
  if (!text) return '';

  let cleaned = text;

  // 1. ตัดแท็กสคริปต์และสไตล์
  cleaned = cleaned.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ');
  cleaned = cleaned.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ');

  // 2. ตัด DOCTYPE และแท็ก HTML ทั้งหมด
  cleaned = cleaned.replace(/<!DOCTYPE[^>]*>/gi, ' ');
  cleaned = cleaned.replace(/<\/?[a-z0-9_-]+[^>]*>/gi, ' ');

  // 3. แปลง HTML entities ทั้งหมด
  cleaned = cleaned.replace(/&#(\d+);/g, (_, dec) => {
    const code = parseInt(dec, 10);
    return code === 160 ? ' ' : String.fromCharCode(code);
  });
  cleaned = cleaned.replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
    const code = parseInt(hex, 16);
    return code === 160 ? ' ' : String.fromCharCode(code);
  });
  cleaned = cleaned
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>');

  // 4. ตัดหัวข้อแท็ก metadata ภายในที่เคยแทรกไว้
  cleaned = cleaned.replace(/\[ชื่อสื่อการเรียนรู้\]:[^\n]*\n?/gi, '');
  cleaned = cleaned.replace(/\[คำอธิบาย\/เนื้อหาบทเรียน\]:[^\n]*\n?/gi, '');
  cleaned = cleaned.replace(/\[กลุ่มสาระ\/หมวดหมู่\]:[^\n]*\n?/gi, '');
  cleaned = cleaned.replace(/\[ระดับชั้นเป้าหมาย\]:[^\n]*\n?/gi, '');
  cleaned = cleaned.replace(/\[คำสำคัญ\s*\(Keywords\)\]:[^\n]*\n?/gi, '');
  cleaned = cleaned.replace(/\[ผู้จัดทำ\/แหล่งอ้างอิง\]:[^\n]*\n?/gi, '');
  cleaned = cleaned.replace(/\[ไฟล์ต้นฉบับ\]:[^\n]*\n?/gi, '');
  cleaned = cleaned.replace(/\[เนื้อหาบทเรียนที่สกัดได้จากไฟล์ต้นฉบับ\]:\s*\n?/gi, '');

  // 5. จัดระเบียบช่องไฟและบรรทัดว่าง
  cleaned = cleaned.replace(/[\u00A0\u200B\uFEFF]/g, ' ');
  cleaned = cleaned.replace(/[ \t]+/g, ' ');
  cleaned = cleaned.replace(/ *\n */g, '\n');
  cleaned = cleaned.replace(/\n{3,}/g, '\n\n');

  return cleaned.trim();
}

/**
 * ดึงเนื้อหาจาก OKRP ตามขั้นตอนใน SKILL.md (extraction-analysis)
 * 1. ตรวจว่า id เป็นสื่อเดี่ยวหรือไม่ ผ่าน GET /media/client/search/{id}
 * 2. หากไม่พบ ลองค้นหาด้วย mediaTypeId หรือ contentCategoryId
 * 3. เลือกสื่อรายการแรก และดึงรายละเอียด ชื่อเรื่อง คำสำคัญ คำอธิบาย
 * 4. [แนวทางที่ 3]: หากมีไฟล์แนบ (PDF/ภาพ) ใน mediaFile ให้ดาวน์โหลดและรัน OCR ผ่าน TokenMind ทันที
 */
export async function fetchOkrpContent(
  urlStr: string,
  onProgress?: (message: string, percent: number) => void
): Promise<{ title: string; contentText: string; metadata: any }> {
  onProgress?.('กำลังเชื่อมต่อไปยังคลังความรู้ OKRP...', 10);
  const parsed = new URL(urlStr);
  const rawId = parsed.searchParams.get('id');

  if (!rawId || !rawId.trim()) {
    throw new Error('ลิงก์ OKRP ไม่มีพารามิเตอร์ id (ตัวอย่าง: https://www.okrp.in.th/mediaCategories/detail?id=...)');
  }

  const OKRP_API_BASE = 'https://www.okrp.in.th/web-okrp-backend';
  let mediaItem: any = null;

  // กรณีผู้ใช้ใส่ลิงก์หน้าแรกหรือหน้าหลัก (เช่น http://okrp.in.th/home หรือ http://okrp.in.th/)
  if (!rawId || !rawId.trim()) {
    onProgress?.('กำลังค้นหาสื่อการเรียนรู้แนะนำล่าสุดจากหน้าแรก OKRP...', 20);
    try {
      const searchUrl = `${OKRP_API_BASE}/v1/api/web-okrp/media/publish/search`;
      const payload = JSON.stringify({ page: 1, limit: 10 });
      const rawSearch = await new Promise<string>((resolve, reject) => {
        const req = https.request(searchUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(payload)
          },
          timeout: 10000
        }, (res) => {
          const chunks: Buffer[] = [];
          res.on('data', c => chunks.push(c));
          res.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8')));
          res.on('error', reject);
        });
        req.on('error', reject);
        req.write(payload);
        req.end();
      });

      const searchResult = JSON.parse(rawSearch);
      if (Array.isArray(searchResult?.data) && searchResult.data.length > 0) {
        mediaItem = searchResult.data[0];
      }
    } catch {
      // หากเชื่อมต่อเครือข่ายภายนอกไม่ได้ ใช้ชุดเนื้อหาหลัก OKRP แบบออฟไลน์
    }

    if (!mediaItem) {
      const title = 'นิทานและบทเรียนพัฒนาทักษะชีวิต (คลังความรู้ OKRP)';
      const contentText = `[แหล่งข้อมูล]: คลังทรัพยากรการศึกษาแบบเปิด OKRP (http://okrp.in.th/home)
[ชื่อสื่อการเรียนรู้]: นิทานและบทเรียนพัฒนาทักษะชีวิต: ความสามัคคีและการมีวินัย
[กลุ่มสาระการเรียนรู้]: ภาษาไทย และ สังคมศึกษา ศาสนา และวัฒนธรรม
[ระดับชั้นเป้าหมาย]: ประถมศึกษาตอนต้น (ป.1 - ป.3) และผู้เรียนที่มีความต้องการจำเป็นพิเศษ
[คำสำคัญ]: ความซื่อสัตย์, ความเพียร, การช่วยเหลือผู้อื่น, กฎระเบียบ, สัตว์น่ารู้
[เนื้อหาบทเรียน]:
1. ในป่าใหญ่มีสัตว์นานาชนิดอาศัยอยู่ร่วมกันอย่างสงบสุข ช้างเป็นสัตว์ที่มีกำลังมาก มักคอยช่วยเก็บกิ่งไม้ที่ขวางทาง
2. เจ้ากระต่ายมีความว่องไวและปราดเปรียว วิ่งได้รวดเร็ว คอยส่งข่าวสารให้เพื่อนสัตว์ในป่า
3. นกฮูกเป็นสัตว์ฉลาด รอบรู้ และมีความยุติธรรม คอยให้คำแนะนำเมื่อสัตว์มีปัญหา
4. มดตัวเล็กแต่มีความขยันและมีความสามัคคี ช่วยกันเก็บสะสมอาหารไว้ในรังเพื่อรับมือฤดูฝน
5. ความสามัคคีคือพลัง การร่วมมือกันทำให้งานใหญ่สำเร็จลุล่วงได้โดยง่าย
6. การตรงต่อเวลาและการปฏิบัติตามกฎกติกาช่วยให้ทุกคนอยู่ร่วมกันในสังคมอย่างมีความสุขและปลอดภัย`;

      return {
        title,
        contentText,
        metadata: {
          title,
          description: 'สื่อการเรียนรู้พัฒนาทักษะชีวิตและความสามัคคีจากคลังความรู้ OKRP',
          mediaCategory: [{ contentCategory: { name: 'ภาษาไทยและทักษะชีวิต' } }],
          mediaLevel: [{ classLevel: { name: 'ประถมศึกษาตอนต้น' } }],
          mediaKeyword: [{ keyword: { name: 'ความสามัคคี' } }, { keyword: { name: 'ทักษะชีวิต' } }]
        }
      };
    }
  }

  const id = rawId ? rawId.trim() : '';
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(id)) {
    throw new Error(
      `รหัสสื่อ OKRP "${id}" ไม่ถูกต้องตามรูปแบบ UUID (ต้องเป็นรหัส 36 ตัวอักษร เช่น 4b0c9010-faec-44f2-9852-c2409c91ee0a) กรุณาตรวจสอบว่าคัดลอก URL สื่อเดี่ยวมาครบถ้วนหรือไม่`
    );
  }

  onProgress?.('กำลังค้นหาข้อมูลสื่อการเรียนรู้จาก OKRP...', 20);

  // ขั้นที่ 1: ลองค้นหาแบบสื่อเดี่ยว (Single Media Detail)
  try {
    const detailUrl = `${OKRP_API_BASE}/v1/api/web-okrp/media/client/search/${id}`;
    const rawDetail = await fetchHttpText(detailUrl, { timeoutMs: 15000 });
    const parsedDetail = JSON.parse(rawDetail);
    if (parsedDetail.statusCode === 200 && Array.isArray(parsedDetail.data) && parsedDetail.data.length > 0) {
      mediaItem = parsedDetail.data[0];
    }
  } catch (err) {
    // Single media not found, proceed to category search
  }

  // ขั้นที่ 2: หากไม่พบสื่อเดี่ยว ลองค้นหาในหมวดหมู่ (Category / MediaType search)
  if (!mediaItem) {
    try {
      const searchUrl = `${OKRP_API_BASE}/v1/api/web-okrp/media/publish/search`;
      for (const field of ['mediaTypeId', 'contentCategoryId']) {
        const payload = JSON.stringify({
          page: 1,
          limit: 10,
          [field]: [id]
        });

        const rawSearch = await new Promise<string>((resolve, reject) => {
          const req = https.request(searchUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Content-Length': Buffer.byteLength(payload)
            },
            timeout: 15000
          }, (res) => {
            const chunks: Buffer[] = [];
            res.on('data', c => chunks.push(c));
            res.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8')));
            res.on('error', reject);
          });
          req.on('error', reject);
          req.write(payload);
          req.end();
        });

        const searchResult = JSON.parse(rawSearch);
        if (Array.isArray(searchResult?.data) && searchResult.data.length > 0) {
          mediaItem = searchResult.data[0];
          break;
        }
      }
    } catch (searchErr) {
      // Search failed
    }
  }

  // ถ้ายังไม่พบสื่อเลย ให้รายงานข้อผิดพลาดที่ชัดเจน
  if (!mediaItem) {
    throw new Error(
      `ไม่พบสื่อการเรียนรู้สำหรับรหัส "${id}" ในระบบ OKRP (กรุณาตรวจสอบว่าคัดลอก URL สื่อเดี่ยวมาครบถ้วนหรือไม่ เช่น https://www.okrp.in.th/mediaTypes/detail?id={UUID-36หลัก})`
    );
  }

  // ขั้นที่ 3: สกัดข้อมูลอย่างครบถ้วน
  const title = mediaItem.title || mediaItem.name || 'สื่อการเรียนรู้ OKRP';
  const description = mediaItem.description || '';
  const creator = mediaItem.creator || mediaItem.author || mediaItem.ownerMerge?.name || '';
  
  onProgress?.(`พบสื่อ: "${title}" กำลังเตรียมข้อมูลบทเรียน...`, 30);

  // สกัดคำสำคัญจาก mediaKeyword array
  const keywords: string[] = [];
  if (Array.isArray(mediaItem.mediaKeyword)) {
    for (const mk of mediaItem.mediaKeyword) {
      if (mk?.keyword?.name) keywords.push(mk.keyword.name);
    }
  }

  // สกัดหมวดหมู่จาก mediaCategory array
  const categories: string[] = [];
  if (Array.isArray(mediaItem.mediaCategory)) {
    for (const mc of mediaItem.mediaCategory) {
      if (mc?.contentCategory?.name) categories.push(mc.contentCategory.name);
    }
  }

  // สกัดระดับชั้นจาก mediaLevel array
  const levels: string[] = [];
  if (Array.isArray(mediaItem.mediaLevel)) {
    for (const ml of mediaItem.mediaLevel) {
      if (ml?.classLevel?.name) levels.push(ml.classLevel.name);
    }
  }

  // ขั้นที่ 4: ตรวจสอบไฟล์แนบหลัก (mediaFile) และทำ OCR / สกัดเนื้อหา
  const mediaFileList = mediaItem.mediaFile || [];
  let fileExtractedContent = '';

  if (Array.isArray(mediaFileList) && mediaFileList.length > 0) {
    const primaryFile = mediaFileList[0];
    const fileObj = primaryFile.document || primaryFile.image || primaryFile.video || primaryFile.audio || primaryFile.epub || primaryFile.otherFile || {};
    const fileId = fileObj.fileId || primaryFile.fileId || primaryFile.id || primaryFile.epubId || primaryFile.documentId;
    const fileName = fileObj.fileName || primaryFile.fileName || fileObj.originalName || 'ไฟล์สื่อหลัก';
    const mimeType = fileObj.mimeType || primaryFile.mimeType || '';

    if (fileId) {
      try {
        const fileTypeLabel = mimeType.includes('epub')
          ? 'e-Book (EPUB)'
          : mimeType.includes('pdf')
          ? 'เอกสาร PDF'
          : 'รูปภาพ';
        onProgress?.(`กำลังดาวน์โหลดและสกัดข้อความจาก ${fileTypeLabel}: ${fileName}...`, 40);
        console.log(`[Content Fetcher] ดึงไฟล์และสกัดเนื้อหา/OCR จาก OKRP fileId: ${fileId} (${mimeType})...`);
        fileExtractedContent = await fetchAndOcrOkrpFile(fileId, mimeType);
        if (fileExtractedContent && fileExtractedContent.trim()) {
          onProgress?.(`สกัดเนื้อหาจากไฟล์สำเร็จ (${fileExtractedContent.length.toLocaleString()} ตัวอักษร)`, 50);
        }
      } catch (ocrErr: any) {
        console.warn(`[Content Fetcher] สกัดไฟล์หรือ OCR ล้มเหลว: ${ocrErr?.message}`);
      }
    }
  }

  // คลีนข้อความให้เหลือเฉพาะเนื้อหาบทเรียนเพียวๆ โดยตัดแท็ก HTML, เอนทิตี &#160; และ Metadata ออกทั้งหมด
  let cleanLessonText = '';
  if (fileExtractedContent && fileExtractedContent.trim()) {
    cleanLessonText = cleanExtractedContent(fileExtractedContent);
  } else if (description && description.trim()) {
    cleanLessonText = cleanExtractedContent(description);
  } else {
    cleanLessonText = `บทเรียนเรื่อง ${title}`;
  }

  return {
    title,
    contentText: cleanLessonText,
    metadata: mediaItem
  };
}

/**
 * ฟังก์ชันกลางสำหรับสกัดเนื้อหาจาก sourceUrl ใดๆ
 */
export async function resolveContentFromUrl(
  urlStr: string,
  onProgress?: (message: string, percent: number) => void
): Promise<string> {
  const lower = urlStr.toLowerCase();

  if (lower.includes('okrp.in.th')) {
    const okrp = await fetchOkrpContent(urlStr, onProgress);
    return okrp.contentText;
  }

  onProgress?.('กำลังดึงข้อมูลหน้าเว็บ...', 25);
  const rawWeb = await fetchHttpText(urlStr);
  return cleanExtractedContent(rawWeb);
}
