/**
 * minimalistIllustrations.js
 * Universal Cute Minimalist Line-Art SVG Library
 * สไตล์ลายเส้นน่ารักมินิมอล (Kawaii/Minimalist Doodle) 
 * สำหรับระบบสร้างเกมการศึกษาเพื่อทุกคน (Central UI Design System)
 * 
 * คุณสมบัติ:
 * 1. Zero External Dependency - เป็นโค้ด SVG เวกเตอร์ 100% ใช้งานแบบ Offline ได้
 * 2. Low Sensory Overload - เส้นขอบมน สบายตา สีพาสเทลคลีน ไม่รบกวนสมาธิ (ADHD/Autism-friendly)
 * 3. Scalable Vector - อัตราส่วน 120x120 ย่อ/ขยายได้คมชัดทุกขนาด
 */

export const MINIMALIST_SVG_CATALOG = {
  // --- หมวดสัตว์น้ำ/ทะเล/ธรรมชาติ (Ocean & Nature) ---
  fish: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="minimalist-svg">
  <path d="M25 60 C38 40 75 36 92 60 C75 84 38 80 25 60 Z" fill="#BFE3F7" stroke="#172033" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M25 60 L10 44 C12 55 12 65 10 76 Z" fill="#FFD966" stroke="#172033" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M52 40 C56 30 68 30 72 38" fill="none" stroke="#172033" stroke-width="3" stroke-linecap="round"/>
  <path d="M52 80 C56 90 68 90 72 82" fill="none" stroke="#172033" stroke-width="3" stroke-linecap="round"/>
  <!-- Happy Eyes & Blush -->
  <circle cx="76" cy="54" r="3.5" fill="#172033"/>
  <circle cx="77.5" cy="52.5" r="1.2" fill="#FFFFFF"/>
  <ellipse cx="78" cy="62" rx="4" ry="2.5" fill="#FDA4AF" opacity="0.8"/>
  <path d="M86 58 Q89 61 86 64" fill="none" stroke="#172033" stroke-width="2.5" stroke-linecap="round"/>
  <!-- Bubbles -->
  <circle cx="100" cy="46" r="3.5" fill="#E0F2FE" stroke="#172033" stroke-width="2"/>
  <circle cx="106" cy="38" r="2.2" fill="#E0F2FE" stroke="#172033" stroke-width="1.8"/>
</svg>`,

  whale: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="minimalist-svg">
  <path d="M22 68 C22 45 52 40 85 45 C98 47 104 55 102 68 C100 82 72 85 45 84 C30 83 22 76 22 68 Z" fill="#BFE8D2" stroke="#172033" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M22 68 L10 56 C14 65 14 72 10 80 Z" fill="#BFE8D2" stroke="#172033" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <!-- Spout -->
  <path d="M60 40 Q55 26 48 30 M60 40 Q68 24 74 30" fill="none" stroke="#38BDF8" stroke-width="2.8" stroke-linecap="round"/>
  <!-- Face -->
  <circle cx="84" cy="58" r="3.5" fill="#172033"/>
  <circle cx="85.5" cy="56.5" r="1.2" fill="#FFFFFF"/>
  <ellipse cx="85" cy="66" rx="4" ry="2.5" fill="#FDA4AF" opacity="0.8"/>
  <path d="M74 72 Q82 76 88 71" fill="none" stroke="#172033" stroke-width="2.5" stroke-linecap="round"/>
</svg>`,

  starfish: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="minimalist-svg">
  <path d="M60 18 Q63 38 78 45 Q98 48 94 65 Q80 72 80 90 Q65 84 50 92 Q50 74 35 68 Q30 50 50 46 Q58 36 60 18 Z" fill="#FFD966" stroke="#172033" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <!-- Cute Face -->
  <circle cx="53" cy="58" r="3" fill="#172033"/>
  <circle cx="67" cy="58" r="3" fill="#172033"/>
  <ellipse cx="48" cy="64" rx="3.5" ry="2" fill="#FDA4AF" opacity="0.8"/>
  <ellipse cx="72" cy="64" rx="3.5" ry="2" fill="#FDA4AF" opacity="0.8"/>
  <path d="M57 66 Q60 70 63 66" fill="none" stroke="#172033" stroke-width="2.5" stroke-linecap="round"/>
</svg>`,

  // --- หมวดสุขภาพ/ร่างกาย/สุขอนามัย (Health & Hygiene) ---
  tooth: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="minimalist-svg">
  <path d="M35 34 C30 20 50 20 60 26 C70 20 90 20 85 34 C82 50 88 78 78 96 C72 100 66 84 60 84 C54 84 48 100 42 96 C32 78 38 50 35 34 Z" fill="#FFFDF8" stroke="#172033" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <!-- Sparkle & Toothbrush -->
  <path d="M88 28 L94 22 M91 22 L97 28" stroke="#F59E0B" stroke-width="2.5" stroke-linecap="round"/>
  <!-- Cute Face -->
  <circle cx="50" cy="50" r="3.2" fill="#172033"/>
  <circle cx="70" cy="50" r="3.2" fill="#172033"/>
  <ellipse cx="44" cy="56" rx="4" ry="2.5" fill="#FDA4AF" opacity="0.85"/>
  <ellipse cx="76" cy="56" rx="4" ry="2.5" fill="#FDA4AF" opacity="0.85"/>
  <path d="M54 58 Q60 66 66 58" fill="none" stroke="#172033" stroke-width="2.5" stroke-linecap="round"/>
</svg>`,

  heart: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="minimalist-svg">
  <path d="M60 92 C32 74 18 56 22 38 C26 22 45 22 60 36 C75 22 94 22 98 38 C102 56 88 74 60 92 Z" fill="#F6B6A8" stroke="#172033" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <!-- Cute Face -->
  <circle cx="48" cy="48" r="3.2" fill="#172033"/>
  <circle cx="72" cy="48" r="3.2" fill="#172033"/>
  <ellipse cx="42" cy="55" rx="3.5" ry="2.2" fill="#F43F5E" opacity="0.75"/>
  <ellipse cx="78" cy="55" rx="3.5" ry="2.2" fill="#F43F5E" opacity="0.75"/>
  <path d="M55 56 Q60 62 65 56" fill="none" stroke="#172033" stroke-width="2.5" stroke-linecap="round"/>
</svg>`,

  apple: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="minimalist-svg">
  <path d="M60 36 C45 24 25 32 25 54 C25 80 46 96 60 96 C74 96 95 80 95 54 C95 32 75 24 60 36 Z" fill="#F87171" stroke="#172033" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <!-- Stem & Leaf -->
  <path d="M60 36 Q62 20 68 18" fill="none" stroke="#172033" stroke-width="3" stroke-linecap="round"/>
  <path d="M66 24 C74 18 82 22 80 28 C74 30 68 28 66 24 Z" fill="#BFE8D2" stroke="#172033" stroke-width="2" stroke-linejoin="round"/>
  <!-- Face -->
  <circle cx="48" cy="60" r="3" fill="#172033"/>
  <circle cx="72" cy="60" r="3" fill="#172033"/>
  <ellipse cx="42" cy="66" rx="3.5" ry="2" fill="#FDA4AF" opacity="0.8"/>
  <ellipse cx="78" cy="66" rx="3.5" ry="2" fill="#FDA4AF" opacity="0.8"/>
  <path d="M55 68 Q60 73 65 68" fill="none" stroke="#172033" stroke-width="2.2" stroke-linecap="round"/>
</svg>`,

  // --- หมวดวิทยาศาสตร์/อวกาศ/สิ่งแวดล้อม (Science & Space) ---
  planet: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="minimalist-svg">
  <!-- Ring behind -->
  <path d="M16 68 C14 55 42 42 78 40 C98 39 110 44 104 53" fill="none" stroke="#172033" stroke-width="3" stroke-linecap="round"/>
  <!-- Body -->
  <circle cx="60" cy="60" r="32" fill="#FFD966" stroke="#172033" stroke-width="3"/>
  <!-- Ring front -->
  <path d="M104 53 C108 65 78 78 42 80 C22 81 12 76 16 68" fill="none" stroke="#172033" stroke-width="3.5" stroke-linecap="round"/>
  <!-- Face -->
  <circle cx="50" cy="56" r="3.2" fill="#172033"/>
  <circle cx="70" cy="56" r="3.2" fill="#172033"/>
  <ellipse cx="43" cy="62" rx="3.5" ry="2" fill="#FDA4AF" opacity="0.8"/>
  <ellipse cx="77" cy="62" rx="3.5" ry="2" fill="#FDA4AF" opacity="0.8"/>
  <path d="M56 63 Q60 68 64 63" fill="none" stroke="#172033" stroke-width="2.5" stroke-linecap="round"/>
</svg>`,

  star: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="minimalist-svg">
  <path d="M60 16 L71 45 L102 46 L78 65 L86 95 L60 78 L34 95 L42 65 L18 46 L49 45 Z" fill="#FFD966" stroke="#172033" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <!-- Face -->
  <circle cx="52" cy="56" r="3" fill="#172033"/>
  <circle cx="68" cy="56" r="3" fill="#172033"/>
  <ellipse cx="46" cy="62" rx="3.5" ry="2" fill="#FDA4AF" opacity="0.8"/>
  <ellipse cx="74" cy="62" rx="3.5" ry="2" fill="#FDA4AF" opacity="0.8"/>
  <path d="M57 63 Q60 67 63 63" fill="none" stroke="#172033" stroke-width="2.5" stroke-linecap="round"/>
</svg>`,

  flask: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="minimalist-svg">
  <path d="M50 20 L70 20 M54 20 L54 44 L86 86 C92 94 86 102 76 102 L44 102 C34 102 28 94 34 86 L66 44 L66 20" fill="#FFFDF8" stroke="#172033" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <!-- Liquid -->
  <path d="M38 88 L82 88 C84 94 80 98 74 98 L46 98 C40 98 36 94 38 88 Z" fill="#BFE8D2" stroke="#172033" stroke-width="2" stroke-linejoin="round"/>
  <!-- Face -->
  <circle cx="53" cy="74" r="2.8" fill="#172033"/>
  <circle cx="67" cy="74" r="2.8" fill="#172033"/>
  <path d="M58 78 Q60 82 62 78" fill="none" stroke="#172033" stroke-width="2.2" stroke-linecap="round"/>
</svg>`,

  // --- หมวดการเรียนรู้/ภาษา/สติปัญญา (Learning & Language) ---
  book: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="minimalist-svg">
  <path d="M60 42 C48 34 26 36 18 42 L18 88 C26 82 48 80 60 88 C72 80 94 82 102 88 L102 42 C94 36 72 34 60 42 Z" fill="#FFFDF8" stroke="#172033" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M60 42 L60 88" stroke="#172033" stroke-width="3" stroke-linecap="round"/>
  <!-- Cute Face on Left Page -->
  <circle cx="34" cy="60" r="3" fill="#172033"/>
  <circle cx="48" cy="60" r="3" fill="#172033"/>
  <ellipse cx="30" cy="66" rx="3.5" ry="2" fill="#FDA4AF" opacity="0.8"/>
  <ellipse cx="52" cy="66" rx="3.5" ry="2" fill="#FDA4AF" opacity="0.8"/>
  <path d="M38 66 Q41 70 44 66" fill="none" stroke="#172033" stroke-width="2.2" stroke-linecap="round"/>
</svg>`,

  pencil: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="minimalist-svg">
  <g transform="rotate(45 60 60)">
    <rect x="48" y="24" width="24" height="60" rx="3" fill="#FFD966" stroke="#172033" stroke-width="3"/>
    <path d="M48 84 L60 102 L72 84 Z" fill="#FDE68A" stroke="#172033" stroke-width="3" stroke-linejoin="round"/>
    <polygon points="56,96 60,102 64,96" fill="#172033"/>
    <rect x="48" y="14" width="24" height="10" rx="3" fill="#FDA4AF" stroke="#172033" stroke-width="3"/>
    <!-- Face -->
    <circle cx="55" cy="50" r="2.5" fill="#172033"/>
    <circle cx="65" cy="50" r="2.5" fill="#172033"/>
    <path d="M58 56 Q60 59 62 56" fill="none" stroke="#172033" stroke-width="2" stroke-linecap="round"/>
  </g>
</svg>`,

  bulb: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="minimalist-svg">
  <path d="M40 50 C40 32 80 32 80 50 C80 62 70 70 68 78 L52 78 C50 70 40 62 40 50 Z" fill="#FFD966" stroke="#172033" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="52" y="82" width="16" height="5" rx="2" fill="#CBD5E1" stroke="#172033" stroke-width="2"/>
  <rect x="54" y="89" width="12" height="4" rx="2" fill="#94A3B8" stroke="#172033" stroke-width="2"/>
  <!-- Rays -->
  <line x1="60" y1="16" x2="60" y2="24" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/>
  <line x1="30" y1="26" x2="36" y2="32" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/>
  <line x1="90" y1="26" x2="84" y2="32" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/>
  <!-- Face -->
  <circle cx="52" cy="52" r="3" fill="#172033"/>
  <circle cx="68" cy="52" r="3" fill="#172033"/>
  <ellipse cx="46" cy="58" rx="3" ry="1.8" fill="#FDA4AF" opacity="0.8"/>
  <ellipse cx="74" cy="58" rx="3" ry="1.8" fill="#FDA4AF" opacity="0.8"/>
  <path d="M57 58 Q60 63 63 58" fill="none" stroke="#172033" stroke-width="2.2" stroke-linecap="round"/>
</svg>`,

  // --- มาสคอตคู่หูการเรียนรู้ (Friendly Companion Mascot) ---
  mascot: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="minimalist-svg">
  <!-- Ears -->
  <circle cx="38" cy="38" r="14" fill="#FFFDF8" stroke="#172033" stroke-width="3"/>
  <circle cx="38" cy="38" r="7" fill="#FDA4AF" opacity="0.6"/>
  <circle cx="82" cy="38" r="14" fill="#FFFDF8" stroke="#172033" stroke-width="3"/>
  <circle cx="82" cy="38" r="7" fill="#FDA4AF" opacity="0.6"/>
  <!-- Head -->
  <circle cx="60" cy="62" r="34" fill="#FFFDF8" stroke="#172033" stroke-width="3"/>
  <!-- Eyes -->
  <circle cx="48" cy="58" r="3.6" fill="#172033"/>
  <circle cx="49.5" cy="56.5" r="1.3" fill="#FFFFFF"/>
  <circle cx="72" cy="58" r="3.6" fill="#172033"/>
  <circle cx="73.5" cy="56.5" r="1.3" fill="#FFFFFF"/>
  <!-- Cheeks -->
  <ellipse cx="41" cy="66" rx="5" ry="3" fill="#FDA4AF" opacity="0.8"/>
  <ellipse cx="79" cy="66" rx="5" ry="3" fill="#FDA4AF" opacity="0.8"/>
  <!-- Nose & Smile -->
  <ellipse cx="60" cy="64" rx="4" ry="2.8" fill="#172033"/>
  <path d="M55 70 Q60 76 65 70" fill="none" stroke="#172033" stroke-width="2.5" stroke-linecap="round"/>
</svg>`,

  // --- ถ้วยรางวัลแห่งความพยายาม (Star Trophy) ---
  trophy: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="minimalist-svg">
  <path d="M38 30 L82 30 C82 56 68 68 60 68 C52 68 38 56 38 30 Z" fill="#FFD966" stroke="#172033" stroke-width="3" stroke-linejoin="round"/>
  <!-- Handles -->
  <path d="M38 36 C24 36 24 54 38 56" fill="none" stroke="#172033" stroke-width="3" stroke-linecap="round"/>
  <path d="M82 36 C96 36 96 54 82 56" fill="none" stroke="#172033" stroke-width="3" stroke-linecap="round"/>
  <!-- Base -->
  <path d="M60 68 L60 84 M46 84 L74 84 L78 94 L42 94 Z" fill="#CBD5E1" stroke="#172033" stroke-width="3" stroke-linejoin="round"/>
  <!-- Star on Cup -->
  <circle cx="60" cy="46" r="3" fill="#172033"/>
  <path d="M56 52 Q60 56 64 52" fill="none" stroke="#172033" stroke-width="2" stroke-linecap="round"/>
</svg>`
};

/**
 * ดึงภาพลายเส้นน่ารักมินิมอลตามเนื้อหา/คีย์เวิร์ด
 * @param {string} domain - 'ocean' | 'health' | 'science' | 'history' | 'general'
 * @param {string} [keyword] - คำสำคัญในเนื้อหาบทเรียน
 * @returns {string} SVG code string
 */
export function getMinimalistIllustration(domain = 'general', keyword = '') {
  const kw = String(keyword || '').toLowerCase();

  // Match keyword directly first
  if (kw.includes('ปลา') || kw.includes('ทะเล') || kw.includes('น้ำ') || kw.includes('คลื่น')) {
    return MINIMALIST_SVG_CATALOG.fish;
  }
  if (kw.includes('วาฬ') || kw.includes('แม่น้ำ') || kw.includes('มหาสมุทร')) {
    return MINIMALIST_SVG_CATALOG.whale;
  }
  if (kw.includes('ฟัน') || kw.includes('แปรงฟัน') || kw.includes('ปาก')) {
    return MINIMALIST_SVG_CATALOG.tooth;
  }
  if (kw.includes('หัวใจ') || kw.includes('ความรัก') || kw.includes('ความรู้สึก')) {
    return MINIMALIST_SVG_CATALOG.heart;
  }
  if (kw.includes('ผลไม้') || kw.includes('อาหาร') || kw.includes('แอปเปิ้ล') || kw.includes('สุขภาพ')) {
    return MINIMALIST_SVG_CATALOG.apple;
  }
  if (kw.includes('ดาว') || kw.includes('อวกาศ') || kw.includes('สุริยะ') || kw.includes('ท้องฟ้า')) {
    return MINIMALIST_SVG_CATALOG.planet;
  }
  if (kw.includes('ทดลอง') || kw.includes('สาร') || kw.includes('วิทยาศาสตร์')) {
    return MINIMALIST_SVG_CATALOG.flask;
  }
  if (kw.includes('หนังสือ') || kw.includes('อ่าน') || kw.includes('ภาษา') || kw.includes('คำศัพท์')) {
    return MINIMALIST_SVG_CATALOG.book;
  }
  if (kw.includes('เขียน') || kw.includes('ดินสอ') || kw.includes('วาด')) {
    return MINIMALIST_SVG_CATALOG.pencil;
  }
  if (kw.includes('คิด') || kw.includes('ปัญญา') || kw.includes('ไอเดีย')) {
    return MINIMALIST_SVG_CATALOG.bulb;
  }

  // Fallback to domain match
  switch (domain) {
    case 'ocean': return MINIMALIST_SVG_CATALOG.fish;
    case 'health': return MINIMALIST_SVG_CATALOG.tooth;
    case 'science': return MINIMALIST_SVG_CATALOG.planet;
    case 'history': return MINIMALIST_SVG_CATALOG.book;
    default: return MINIMALIST_SVG_CATALOG.mascot;
  }
}
