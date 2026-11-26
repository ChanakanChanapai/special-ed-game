# 🎮 ระบบสร้างเกมการศึกษาเพื่อทุกคน (Accessible Educational Game Studio)

<div align="center">

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS_v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google_Gemini_AI-4285F4?style=for-the-badge&logo=google&logoColor=white)

**ระบบสำหรับอาจารย์และผู้สอนเพื่อสร้างเกมการศึกษาอัตโนมัติจากเอกสาร PDF, EPUB และวิดีโอ**  
ออกแบบตามมาตรฐานการเข้าถึงสากล (Universal Design for Learning & Web Accessibility) เพื่อผู้เรียนที่มีความต้องการจำเป็นพิเศษและพิการซ้อน

[🎮 ทดลองเล่นเกมทันที (Showcase)](#-10-เทมเพลตเกมการศึกษาออฟไลน์) • [🚀 การติดตั้งและเริ่มใช้งาน](#-การติดตั้งและเริ่มใช้งาน-quick-start) • [✨ ฟีเจอร์เด่น](#-ฟีเจอร์เด่น) • [♿ มาตรฐานการเข้าถึง](#-การปรับแต่งการเข้าถึงตามกลุ่มผู้เรียน-accessibility-profiles)

</div>

---

## ✨ ฟีเจอร์เด่น

1. **สกัดเนื้อหาและวิเคราะห์บทเรียนอัตโนมัติ (Content Extraction & OCR)**
   - อัปโหลดเอกสาร PDF พร้อมระบบ Thai OCR ในตัว, ไฟล์ EPUB หรือใส่ข้อความบทเรียนโดยตรง
   - วิเคราะห์สรุปใจความสำคัญ คำสำคัญ (Keywords) และแนวคิดหลักของบทเรียน
2. **สร้างข้อสอบอัจฉริยะตามทฤษฎีกาเย่ (Gagné's 9 Events & AI Question Generation)**
   - ปรับโครงสร้างคำถามตามหลักจิตวิทยาการเรียนรู้ 9 ขั้นของกาเย่
   - ระบบ **Evidence Verification** ตรวจสอบว่าคำถามและเฉลยต้องอ้างอิงจากเนื้อหาจริงเท่านั้น ป้องกันข้อสอบหลุดกรอบ
3. **ส่งออกเกม HTML เดี่ยวเล่นออฟไลน์ 100% (Standalone Single-File Export)**
   - ฝังเสียงสังเคราะห์ (Web Audio API), ภาพประกอบ และสไตล์ CSS ทั้งหมดรวมอยู่ในไฟล์เดียว
   - ส่งออกและนำไปเปิดเล่นบนแท็บเล็ต คอมพิวเตอร์ หรือสมาร์ตโฟนได้โดยไม่ต้องต่อเน็ต
4. **อินเตอร์เฟซหนังสือนิทานเวทมนตร์ (Interactive Grimoire UI)**
   - UI รูปแบบสมุดเวทมนตร์ RPG Fantasy ช่วยดึงดูดความสนใจของผู้เรียน
5. **รองรับระบบส่งออกรายงาน IEP (Individualized Education Program)**
   - มีระบบบันทึกคะแนน ความเร็วในการตอบ และประเมินผลส่งออกเป็นไฟล์ CSV สำหรับอาจารย์

---

## 🎮 10 เทมเพลตเกมการศึกษาออฟไลน์

เปิดเล่นผ่านบราวเซอร์ได้ทันทีโดยไม่ต้องเปิดเซิร์ฟเวอร์ (สามารถเปิดผ่าน `showcase.html` หรือคลิกไฟล์ในโฟลเดอร์ `template/`):

| # | ชื่อเกม | เหมาะสำหรับกลุ่มผู้เรียน | ไฟล์เทมเพลต |
|---|---|---|---|
| 1 | **Speedy Lane: Right Way Runner** | สมาธิสั้น (ADHD) & การเคลื่อนไหว | [`template/subway-correct-lane.html`](template/subway-correct-lane.html) |
| 2 | **Escape The School: ผจญภัยหนีโรงเรียน** | ทั่วไป & สมาธิสั้น (การสังเกตและไขปริศนา) | [`template/escape-the-school.html`](template/escape-the-school.html) |
| 3 | **Quiz Jenga 3D: ตึกถล่มตอบคำถาม** | การมองเห็น & ฝึกสมาธิ (ฟิสิกส์ 3 มิติ) | [`template/quiz-jenga-3d.html`](template/quiz-jenga-3d.html) |
| 4 | **Wave & Play: AR World (จับฟอง/ตีตุ่น)** | สายตาเลือนราง (High-Contrast & Audio Cues) | [`template/wave_play_ar_world.html`](template/wave_play_ar_world.html) |
| 5 | **Step & Run: Finish Line Race** | ร่างกายและการเคลื่อนไหว (รองรับ Single-Switch) | [`template/finish-line-race.html`](template/finish-line-race.html) |
| 6 | **Memory Pair: จับคู่การ์ดความจำ** | ออทิสติก & ความจำการทำงาน (Sensory Reduction) | [`template/memory-card-matching.html`](template/memory-card-matching.html) |
| 7 | **Logic Match: Categorize & Win** | สติปัญญา & การคิดเชิงตรรกะ (ลากวางจัดหมวดหมู่) | [`template/categorize.html`](template/categorize.html) |
| 8 | **Fishing Champion: ตกปลาคำตอบ** | ออทิสติก & การได้ยิน (ผ่อนคลาย ไม่มีเสียงแหลม) | [`template/fishing-correct-answer.html`](template/fishing-correct-answer.html) |
| 9 | **Little Writer: Fill the Blanks** | บกพร่องทางการเรียนรู้ (LD ด้านการอ่านการเขียน) | [`template/fill-blank.html`](template/fill-blank.html) |
| 10 | **Answer Meteor: อุกกาบาตคำตอบ** | ทั่วไป & ฝึกไหวพริบการตัดสินใจ | [`template/answer-meteor.html`](template/answer-meteor.html) |

---

## ♿ การปรับแต่งการเข้าถึงตามกลุ่มผู้เรียน (Accessibility Profiles)

ระบบรองรับการตั้งค่าตามสภาวะของผู้เรียน 7 กลุ่มเป้าหมาย:
* **สายตาเลือนราง (Visual Impairment):** ธีมสีตัดกันสูง (High Contrast เหลือง-ดำ), ตัวอักษรขนาดใหญ่พิเศษปรับขนาดอัตโนมัติ (`fit-text.js`), และเสียงบรรยาย Audio Cues
* **การได้ยิน (Hearing Impairment):** มีข้อความคำบรรยาย (Captions) สำหรับทุกเสียง และเน้นสัญญาณภาพ (Visual Feedback)
* **สติปัญญา (Intellectual Disability):** ลดจำนวนตัวเลือกให้เหลือ 2 ตัวเลือก คำอธิบายกระชับ ภาษาเข้าใจง่าย พร้อมภาพประกอบเชิงนามธรรมน้อย
* **ออทิสติก (Autism Spectrum):** ปิดแอนิเมชันที่ฉูดฉาด (Sensory Reduction), ใช้ตารางเวลาภาพ (Visual Schedule), และไม่มีเสียงรบกวนกระทันหัน
* **สมาธิสั้น (ADHD):** เกมเพลย์สั้นกระชับ (Micro-session), ให้ Feedback รางวัลทันที, ตัวนับเวลาถอยหลังแบบแถบสี
* **การเรียนรู้เฉพาะด้าน LD (Learning Disabilities):** ตัวอักษรสำหรับผู้มีภาวะ Dyslexia, เพิ่มระยะห่างบรรทัด, ระบบช่วยอ่านออกเสียงข้อความ (TTS)
* **ร่างกายและการเคลื่อนไหว (Physical/Motor):** รองรับ **Single-Switch Scanning** ควบคุมเกมได้ด้วยปุ่ม Spacebar เพียงปุ่มเดียว หรือคลิกที่จุดใดก็ได้บนหน้าจอ

---

## 🚀 การติดตั้งและเริ่มใช้งาน (Quick Start)

### ความต้องการของระบบ (Prerequisites)
* [Node.js](https://nodejs.org/) (เวอร์ชัน 18.0 ขึ้นไป)
* Google Gemini API Key ([รับ API Key ฟรีที่ Google AI Studio](https://aistudio.google.com/))

### 1. โคลนโปรเจกต์
```bash
git clone https://github.com/ChanakanChanapai/special-ed-game.git
cd special-ed-game
```

### 2. ติดตั้ง Dependencies
```bash
npm install
```

### 3. ตั้งค่าสภาพแวดล้อม (Environment Variables)
คัดลอกไฟล์ `.env.example` ไปเป็น `.env` แล้วระบุ API Key ของคุณ:
```bash
cp .env.example .env
```
เปิดไฟล์ `.env` แล้วใส่คีย์:
```env
GEMINI_API_KEY=your_actual_gemini_api_key_here
PORT=3000
```

### 4. รันระบบสตูดิโอ (Development Mode)
```bash
npm run dev
```
เปิดบราวเซอร์ไปที่: **`http://localhost:3000`**

### 5. บิลด์สำหรับ Production
```bash
npm run build
npm run preview
```

---

## 📂 โครงสร้างโฟลเดอร์ของโปรเจกต์

```text
special-ed-game/
├── public/                 # ไฟล์ Static (ภาพตัวอย่างเทมเพลต, narrator.js, fit-text.js)
├── server/                 # Backend API (Express + Google GenAI + OCR Services)
│   ├── app.ts              # Express API Routes & AI Pipelines
│   └── lib/                # ตัวจัดการ OCR, สกัดเนื้อหา, และประกอบเกม HTML
├── shared/                 # โครงสร้าง Schema, Game Registry, และ Design System
│   ├── features.json       # สเปกฟีเจอร์การเข้าถึง
│   ├── game-registry.json  # สเปกเทมเพลตเกม
│   └── themeAdapter.ts     # ระบบแมปชุดสีและธีมภาพประกอบ
├── src/                    # Frontend React Application
│   ├── components/         # React Components (3D Grimoire Book, Wizard, Previews)
│   ├── services/           # Service ติดต่อ API & จัดการ Game Config
│   └── utils/              # ตัวส่งออก Standalone HTML (exportHtml.ts)
├── template/               # 10 Standalone Offline Game Templates (HTML/CSS/JS)
├── index.html              # Entry Point ของ React Studio (พร้อม Offline Portal Fallback)
├── showcase.html           # คลังรวมเกมออฟไลน์แบบ Static Standalone
└── vite.config.ts          # การตั้งค่า Vite & Express Middleware
```

---

## 📄 ใบอนุญาต (License)

โปรเจกต์นี้พัฒนาขึ้นเพื่อการศึกษาและการเรียนรู้แบบเปิดเพื่อสังคม (Educational Open Source Project) เพื่อสนับสนุนอาจารย์ ผู้ปกครอง และผู้เรียนที่มีความต้องการจำเป็นพิเศษทุกคน ❤️
