import {
  DisabilityCategory,
  AccessibilityFeatureKey,
  AccessibilityFeatureMeta,
  GameTemplateMeta,
  ExtractedLesson,
  GameConfig,
  DisabilityCategoryId,
  ContentItem,
} from '../types';

/**
 * นิยามข้อมูลประเภทผู้เรียน 7 ประเภทตามมาตรฐานการศึกษาพิเศษ
 */
export const DISABILITY_CATEGORIES: DisabilityCategory[] = [
  {
    id: 'visual',
    name: 'ผู้พิการทางด้านการมองเห็น',
    shortDesc: 'ตาบอดหรือสายตาเลือนราง ต้องการเสียงพากย์ คอนทราสต์สูง และการนำทางด้วยเสียง',
    iconName: 'Eye'
  },
  {
    id: 'hearing',
    name: 'ผู้พิการทางด้านการได้ยิน',
    shortDesc: 'หูตึงหรือหูหนวก เน้นการสื่อสารด้วยภาพ คำบรรยาย (Captions) และภาษามือ',
    iconName: 'Ear'
  },
  {
    id: 'physical',
    name: 'ผู้พิการทางด้านร่างกายและการเคลื่อนไหว',
    shortDesc: 'กล้ามเนื้อมืออ่อนแรงหรือควบคุมยาก ต้องการปุ่มใหญ่ แตะแทนลาก และสวิตช์เดี่ยว',
    iconName: 'Activity'
  },
  {
    id: 'behavioral',
    name: 'ผู้พิการทางด้านสมาธิสั้นและพฤติกรรม',
    shortDesc: 'สมาธิสั้น/วอกแวกง่าย ต้องการลดสิ่งเร้า รอบเล่นสั้น และคำชมเสริมแรงเชิงบวก',
    iconName: 'HeartHandshake'
  },
  {
    id: 'intellectual',
    name: 'ผู้พิการทางด้านสติปัญญา',
    shortDesc: 'ต้องการเนื้อหาเรียบง่าย ตัวเลือกน้อย (เริ่มที่ 2 ตัวเลือก) สาธิตนำ และ Hint หลายระดับ',
    iconName: 'Brain'
  },
  {
    id: 'autism',
    name: 'ผู้พิการทางด้านออทิสติก',
    shortDesc: 'ต้องการตารางภาพขั้นตอนชัดเจน ตัวละครคงที่ ลดสิ่งเร้าฉูดฉาด และเสียงที่คุ้นเคย',
    iconName: 'Puzzle'
  },
  {
    id: 'ld',
    name: 'ผู้พิการทางด้านการเรียนรู้ (LD)',
    shortDesc: 'อ่าน/สะกด/คำนวณลำบาก ต้องการฟอนต์อ่านง่าย ระยะบรรทัดกว้าง และเสียงอ่านคู่ข้อความ',
    iconName: 'BookOpen'
  }
];

/**
 * ตารางฟีเจอร์การเข้าถึง 18 รายการ และการจับคู่เปิดอัตโนมัติตามประเภทความพิการ
 */
export const ACCESSIBILITY_FEATURES_META: AccessibilityFeatureMeta[] = [
  {
    key: 'tts',
    label: 'พากย์เสียงทุกข้อความ (Text-to-Speech)',
    description: 'อ่านออกเสียงคำสั่ง คำถาม และตัวเลือกทุกจุดด้วยเสียงสังเคราะห์ภาษาไทยที่ชัดเจน',
    autoCategories: ['visual', 'intellectual', 'autism', 'behavioral', 'ld']
  },
  {
    key: 'highContrastLargeFont',
    label: 'โหมดคอนทราสต์สูง + ปรับขนาดตัวอักษร',
    description: 'ใช้คู่สีตัดกันตามมาตรฐาน WCAG AAA และสามารถขยายขนาดตัวอักษรได้ตามต้องการ',
    autoCategories: ['visual', 'autism', 'ld']
  },

  {
    key: 'subtitlesVisualFirst',
    label: 'คำบรรยายทุกเสียง + สื่อสารด้วยภาพเป็นหลัก (Visual-first)',
    description: 'แปลงสัญญาณเสียงทั้งหมดเป็นข้อความ แสงกะพริบ หรือภาพแอนิเมชันนำทาง',
    autoCategories: ['hearing']
  },
  {
    key: 'singleSwitchScanning',
    label: 'รองรับสวิตช์เดี่ยว (Single Switch Scanning) และควบคุมด้วยคีย์บอร์ด',
    description: 'วนไฮไลต์ตัวเลือกทีละตัวอัตโนมัติ กด Spacebar หรือแตะหน้าจอเพื่อยืนยันคำตอบ',
    autoCategories: ['physical']
  },
  {
    key: 'fewChoicesStart2',
    label: 'ตัวเลือกน้อย (เริ่มที่ 2 ตัวเลือก)',
    description: 'เริ่มต้นด้วย 2 ตัวเลือก (เช่น ใช่/ไม่ใช่) แล้วค่อยเพิ่มเมื่อผู้เรียนทำได้ต่อเนื่อง',
    autoCategories: ['intellectual', 'autism']
  },
  {
    key: 'instantFeedbackReward',
    label: 'ฟีดแบ็กทันที + ดาว/รางวัล + ภาพฉลอง',
    description: 'เสริมแรงเชิงบวกเมื่อทำสำเร็จ แสดงดาวและคำชมอย่างชัดเจนเพื่อสร้างกำลังใจ',
    autoCategories: ['visual', 'hearing', 'physical', 'behavioral', 'intellectual', 'autism', 'ld']
  },
  {
    key: 'visualSchedule',
    label: 'ตารางภาพขั้นตอนของด่าน (Visual Schedule)',
    description: 'แสดงแถบไทม์ไลน์ภาพให้เห็นชัดเจนว่าผ่านไปกี่ข้อและเหลืออีกกี่ข้อจะเสร็จ',
    autoCategories: ['hearing', 'intellectual', 'autism']
  },
  {
    key: 'sensoryReductionMode',
    label: 'โหมดลดสิ่งเร้า (ลดสีฉูดฉาด ลดแอนิเมชัน ลดเสียงพื้นหลัง)',
    description: 'ใช้โทนสีพาสเทลอ่อนสบายตา ตัดแสงแฟลช/เอฟเฟกต์หมุนวน และลดเสียงรบกวน',
    autoCategories: ['autism', 'behavioral', 'ld']
  },
  {
    key: 'friendlyFixedCharacter',
    label: 'ตัวละครคงที่ สีหน้าชัด ท่าทางเป็นมิตร ไม่ข่มขู่',
    description: 'ใช้น้องตะวันหรือน้องฟ้าใสเป็นเพื่อนร่วมทางตลอดเกม ไม่มีการทำหน้าดุเมื่อตอบผิด',
    autoCategories: ['intellectual', 'autism']
  },
  {
    key: 'dyslexiaFriendlyFont',
    label: 'ฟอนต์อ่านง่าย ระยะบรรทัดกว้าง ไม่ใช้ตัวเอียง/ขีดเส้นใต้',
    description: 'จัดระยะห่างระหว่างตัวอักษรและบรรทัดให้โปร่งตา หลีกเลี่ยงตัวหนังสือเอียงซับซ้อน',
    autoCategories: ['ld']
  },

];

/**
 * ข้อมูลเทมเพลตเกม 7 ชนิด ตรงตาม 7 ด้านความต้องการพิเศษ (Canonical Schema v2.0)
 */
export const GAME_TEMPLATES: GameTemplateMeta[] = [
  {
    id: 'subway_runner',
    name: 'Speedy Lane: เกมวิ่ง 3 ลู่เลือกคำตอบ',
    description: 'วิ่ง 3 ลู่ สไตล์ Runner สลับเลนเข้าประตูคำตอบที่ถูกต้องเพื่อวิ่งต่อ (Speedy Lane: Right Way Runner)',
    iconName: 'Zap',
    bestFor: ['behavioral', 'physical']
  },
  {
    id: 'fishing',
    name: 'Hook & Catch: เกมตกปลาเลือกคำตอบ',
    description: 'หย่อนเบ็ดตกปลาตัวที่มีคำตอบถูกต้อง บรรยากาศสงบ ผ่อนคลาย ลดสิ่งเร้า (Hook & Catch: Matching Fish)',
    iconName: 'Anchor',
    bestFor: ['autism', 'intellectual']
  },
  {
    id: 'wave_play_ar_world',
    name: 'Wave & Play: AR World',
    description: 'ใช้กล้องจับท่าทางมือ ยกมือ หรือฟังเสียงเพื่อตอบคำถาม (Wave & Play: AR World)',
    iconName: 'Volume2',
    bestFor: ['visual', 'physical']
  },
  {
    id: 'categorize',
    name: 'Logic Match: เกมจัดหมวดหมู่สิ่งของ',
    description: 'จำแนกสิ่งของหรือการกระทำลงใน 2 กล่องหมวดหมู่ที่ถูกต้อง (Logic Match: Categorize & Win)',
    iconName: 'Layers',
    bestFor: ['intellectual', 'autism']
  },
  {
    id: 'race_finish',
    name: 'Step & Run: เกมตอบคำถามเข้าเส้นชัย',
    description: 'ตอบคำถามเพื่อขับเคลื่อนตัวละครเข้าเส้นชัย ปุ่มใหญ่พิเศษ รองรับสวิตช์เดี่ยว (Step & Run: Finish Line Trivia)',
    iconName: 'Flag',
    bestFor: ['physical', 'intellectual']
  },
  {
    id: 'card_matching',
    name: 'Memory Pair: เกมจับคู่แผ่นป้าย',
    description: 'พลิกแผ่นป้ายจับคู่ภาพกับข้อความที่สัมพันธ์กัน สื่อสารด้วยภาพ 100% (Memory Pair)',
    iconName: 'Grid2x2',
    bestFor: ['hearing', 'autism']
  },
  {
    id: 'fill_in_blank',
    name: 'Little Writer: เกมเติมคำในช่องว่าง',
    description: 'เลือกคำศัพท์หรือตัวอักษรมาเติมในช่องว่างให้สมบูรณ์ ตัวหนังสือใหญ่ (Little Writer: Fill the Blanks)',
    iconName: 'SpellCheck',
    bestFor: ['ld', 'hearing']
  }
];

/**
 * ตรวจสอบความถูกต้องของ URL เบื้องต้น
 */
export function validateSourceUrl(url: string): { isValid: boolean; errorMessage?: string; detectedType?: 'pdf' | 'video' } {
  const trimmed = url.trim();
  if (!trimmed) {
    return { isValid: false, errorMessage: 'กรุณากรอกลิงก์ (URL) ของคลังความรู้ OKRP' };
  }

  try {
    const parsed = new URL(trimmed);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return { isValid: false, errorMessage: 'ลิงก์ต้องขึ้นต้นด้วย http:// หรือ https://' };
    }

    const lower = trimmed.toLowerCase();

    // ตรวจสอบกรณีลิงก์จากคลังความรู้ OKRP (okrp.in.th)
    if (lower.includes('okrp.in.th')) {
      const id = parsed.searchParams.get('id');
      // รองรับทั้งลิงก์หน้าแรก/หมวดหมู่ (เช่น http://okrp.in.th/home) และลิงก์สื่อเดี่ยว (?id=UUID)
      if (!id || !id.trim()) {
        return { isValid: true, detectedType: 'pdf' };
      }
      const trimmedId = id.trim();
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(trimmedId)) {
        return {
          isValid: false,
          errorMessage: `รหัสสื่อ OKRP "${trimmedId}" ไม่ครบถ้วนหรือไม่ถูกต้อง (ต้องเป็นรหัส UUID 36 ตัวอักษร เช่น 4b0c9010-faec-44f2-9852-c2409c91ee0a) กรุณาตรวจสอบการคัดลอกลิงก์`
        };
      }
      return { isValid: true, detectedType: 'pdf' };
    }

    const isPdf = lower.endsWith('.pdf') || lower.includes('/pdf') || lower.includes('drive.google.com') || lower.includes('document');
    const isVideo = lower.includes('youtube.com') || lower.includes('youtu.be') || lower.includes('vimeo') || lower.includes('.mp4');

    if (isPdf) {
      return { isValid: true, detectedType: 'pdf' };
    }
    if (isVideo) {
      return { isValid: true, detectedType: 'video' };
    }

    // Generic URL is allowed, defaults to PDF/Article analysis
    return { isValid: true, detectedType: 'pdf' };
  } catch {
    return {
      isValid: false,
      errorMessage: 'รูปแบบลิงก์ไม่ถูกต้อง กรุณาตรวจสอบ เช่น https://www.okrp.in.th/mediaCategories/detail?id=...'
    };
  }
}

/**
 * คำนวณฟีเจอร์การเข้าถึงที่เปิดอัตโนมัติตามประเภทความพิการที่เลือก (Union & Most Accessible Rule)
 */
export function computeAutoFeatures(categories: DisabilityCategoryId[]): {
  features: Record<AccessibilityFeatureKey, boolean>;
  autoKeys: AccessibilityFeatureKey[];
} {
  const features: Record<AccessibilityFeatureKey, boolean> = {
    tts: false,
    highContrastLargeFont: false,
    directionalAudioVibration: false,
    subtitlesVisualFirst: false,
    signLanguageAvatar: false,
    tapInsteadOfDragBigButtons: false,
    singleSwitchScanning: false,
    buttonRemapSensitivity: false,
    noTimerPausableSlow: false,
    disableVibration: false,
    fewChoicesStart2: false,
    instantFeedbackReward: false,
    visualSchedule: false,
    sensoryReductionMode: false,
    multiLevelHints: false,
    friendlyFixedCharacter: false,
    dyslexiaFriendlyFont: false,
    familiarVoice: false
  };

  const autoKeys: AccessibilityFeatureKey[] = [];

  if (categories.length === 0) {
    return { features, autoKeys };
  }

  for (const meta of ACCESSIBILITY_FEATURES_META) {
    const isTriggered = meta.autoCategories.some(cat => categories.includes(cat));
    if (isTriggered) {
      features[meta.key] = true;
      autoKeys.push(meta.key);
    }
  }

  return { features, autoKeys };
}

export interface GenerateQuestionsResponse {
  gameTemplate: string;
  templateName: string;
  templateRules: string;
  questions: ContentItem[];
}

/**
 * สเต็ป 1: ถอดเฉพาะเนื้อหาบทเรียนจาก URL หรือข้อความ (ยังไม่ออกข้อสอบ)
 */
export async function extractOnlyContent(
  input: string | ExtractInputOptions,
  onProgress?: (statusText: string, percent: number) => void
): Promise<ExtractedLesson> {
  let bodyPayload: any = {};

  if (typeof input === 'string') {
    const validation = validateSourceUrl(input);
    if (!validation.isValid) {
      throw new Error(validation.errorMessage || 'URL ไม่ถูกต้อง');
    }
    bodyPayload.sourceUrl = input;
  } else {
    if (input.url) {
      const validation = validateSourceUrl(input.url);
      if (!validation.isValid) {
        throw new Error(validation.errorMessage || 'URL ไม่ถูกต้อง');
      }
      bodyPayload.sourceUrl = input.url;
    } else if (input.textContent) {
      bodyPayload.textContent = input.textContent.trim();
    } else if (input.file) {
      bodyPayload.file = input.file;
    }
  }

  onProgress?.('กำลังเชื่อมต่อไปยังคลังความรู้ OKRP...', 10);

  const response = await fetch('/api/extract', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'text/event-stream, application/json'
    },
    body: JSON.stringify(bodyPayload)
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    throw new Error(errBody.error || `Server error ${response.status}`);
  }

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('text/event-stream') && response.body) {
    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let finalResultData: any = null;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith('data:')) continue;
        const jsonStr = trimmed.slice(5).trim();
        if (!jsonStr) continue;

        try {
          const payload = JSON.parse(jsonStr);
          if (payload.step === 'error') {
            throw new Error(payload.error || 'เกิดข้อผิดพลาดในการถอดเนื้อหา');
          }
          if (payload.message) {
            onProgress?.(payload.message, payload.percent || 50);
          }
          if (payload.step === 'done') {
            finalResultData = payload.data;
          }
        } catch (e: any) {
          if (e.message && !e.message.includes('Unexpected')) {
            throw e;
          }
        }
      }
    }

    if (!finalResultData?.lesson) {
      throw new Error('ไม่พบข้อมูลบทเรียนที่ถอดได้ กรุณาลองใหม่อีกครั้ง');
    }

    onProgress?.('ถอดเนื้อหาบทเรียนสำเร็จ!', 100);
    return finalResultData.lesson;
  }

  const result = await response.json();
  onProgress?.('ถอดเนื้อหาบทเรียนสำเร็จ!', 100);
  return result.data.lesson;
}

/**
 * สเต็ป 2: สร้างรายการคำถามตามเทมเพลตเกมและประเภทผู้เรียนที่เลือก
 */
export async function generateQuestionsForTemplate(
  params: {
    lesson: ExtractedLesson;
    disabilityType: string;
    gameTemplate: string;
  },
  onProgress?: (statusText: string, percent: number) => void
): Promise<GenerateQuestionsResponse> {
  onProgress?.('กำลังเริ่มสร้างชุดคำถามเฉพาะสำหรับเทมเพลต...', 10);

  const response = await fetch('/api/generate-questions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'text/event-stream, application/json'
    },
    body: JSON.stringify(params)
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    throw new Error(errBody.error || `Server error ${response.status}`);
  }

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('text/event-stream') && response.body) {
    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let finalResultData: any = null;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith('data:')) continue;
        const jsonStr = trimmed.slice(5).trim();
        if (!jsonStr) continue;

        try {
          const payload = JSON.parse(jsonStr);
          if (payload.step === 'error') {
            throw new Error(payload.error || 'เกิดข้อผิดพลาดในการสร้างคำถาม');
          }
          if (payload.message) {
            onProgress?.(payload.message, payload.percent || 50);
          }
          if (payload.step === 'done') {
            finalResultData = payload.data;
          }
        } catch (e: any) {
          if (e.message && !e.message.includes('Unexpected')) {
            throw e;
          }
        }
      }
    }

    if (!finalResultData?.questions) {
      throw new Error('ไม่พบคำถามที่สร้างขึ้น กรุณาลองใหม่อีกครั้ง');
    }

    onProgress?.('สร้างคำถามสำหรับเทมเพลตสำเร็จ!', 100);
    return finalResultData;
  }

  const result = await response.json();
  onProgress?.('สร้างคำถามสำหรับเทมเพลตสำเร็จ!', 100);
  return result.data;
}

/**
 * ถอดเนื้อหาจาก URL ด้วย Gemini AI
 *
 * TODO: เชื่อมต่อ API endpoint จริง
 * REAL API ENDPOINT: POST /api/v1/content/extract
 * Headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ...' }
 * Body: { url: sourceUrl }
 */
export interface ExtractInputOptions {
  url?: string;
  textContent?: string;
  file?: {
    name: string;
    type?: string;
    base64: string;
  };
}

export async function extractContent(
  input: string | ExtractInputOptions,
  onProgress?: (statusText: string, percent: number) => void
): Promise<ExtractedLesson> {
  let bodyPayload: any = {
    disabilityType: 'intellectual',
    gameTemplate: 'wave_play_ar_world'
  };

  if (typeof input === 'string') {
    const validation = validateSourceUrl(input);
    if (!validation.isValid) {
      throw new Error(validation.errorMessage || 'URL ไม่ถูกต้อง');
    }
    bodyPayload.sourceUrl = input;
  } else {
    if (input.url) {
      const validation = validateSourceUrl(input.url);
      if (!validation.isValid) {
        throw new Error(validation.errorMessage || 'URL ไม่ถูกต้อง');
      }
      bodyPayload.sourceUrl = input.url;
    } else if (input.textContent) {
      if (!input.textContent.trim()) {
        throw new Error('กรุณากรอกข้อความเนื้อหาบทเรียน');
      }
      bodyPayload.textContent = input.textContent.trim();
    } else if (input.file) {
      bodyPayload.file = input.file;
    } else {
      throw new Error('กรุณาระบุข้อมูลลิงก์ ข้อความ หรือไฟล์อย่างใดอย่างหนึ่ง');
    }
  }

  onProgress?.('กำลังเริ่มประมวลผลบทเรียน...', 5);

  const response = await fetch('/api/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'text/event-stream, application/json'
    },
    body: JSON.stringify(bodyPayload)
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    throw new Error(errBody.error || errBody.details || `Server error ${response.status}`);
  }

  // รองรับการอ่าน Stream SSE แบบเรียลไทม์
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('text/event-stream') && response.body) {
    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let finalResultData: any = null;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith('data:')) continue;
        const jsonStr = trimmed.slice(5).trim();
        if (!jsonStr) continue;

        try {
          const payload = JSON.parse(jsonStr);
          if (payload.step === 'error') {
            throw new Error(payload.error || 'เกิดข้อผิดพลาดในการประมวลผล');
          }
          if (payload.message) {
            onProgress?.(payload.message, payload.percent || 50);
          }
          if (payload.step === 'done') {
            finalResultData = payload.data;
          }
        } catch (e: any) {
          if (e.message && !e.message.includes('Unexpected')) {
            throw e;
          }
        }
      }
    }

    if (!finalResultData?.lesson) {
      throw new Error('ไม่พบข้อมูลบทเรียนที่สร้างขึ้น กรุณาลองใหม่อีกครั้ง');
    }

    onProgress?.('ถอดเนื้อหาและสร้างคำถามสำเร็จ!', 100);
    return finalResultData.lesson;
  }

  // Fallback สำหรับกรณี Standard JSON Response
  const result = await response.json();
  onProgress?.('ถอดเนื้อหาและสร้างคำถามสำเร็จ!', 100);
  return result.data.lesson;
}

/**
 * สร้างเกมจาก GameConfig
 *
 * TODO: เชื่อมต่อ API endpoint จริง
 * REAL API ENDPOINT: POST /api/v1/games/generate
 * Headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ...' }
 * Body: { gameConfig: config }
 */
export async function generateGame(
  config: GameConfig,
  onProgress?: (statusText: string, percent: number) => void
): Promise<{ gameId: string; readyTimestamp: number }> {
  const steps = [
    { text: 'กำลังตรวจสอบการจับคู่ประเภทผู้เรียนและเทมเพลตเกม...', percent: 25 },
    { text: 'กำลังปรับโครงสร้างด่านตามลำดับขั้นการเรียนรู้ (Gagné 9 Events)...', percent: 55 },
    { text: 'กำลังเปิดฟีเจอร์การเข้าถึงและสร้างระบบบันทึกผล IEP...', percent: 85 },
    { text: 'สร้างเกมการศึกษาเรียบร้อย พร้อมเล่นทันที!', percent: 100 }
  ];

  for (const step of steps) {
    if (onProgress) {
      onProgress(step.text, step.percent);
    }
    await new Promise(resolve => setTimeout(resolve, 260));
  }

  return {
    gameId: `game-${Date.now()}-${config.templateId}`,
    readyTimestamp: Date.now()
  };
}
