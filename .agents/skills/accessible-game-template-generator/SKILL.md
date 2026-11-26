---
name: accessible-game-template-generator
description: สร้างเกมการเรียนรู้ HTML เดี่ยวจาก Question Bank JSON ที่เตรียมและตรวจสอบมาแล้ว รองรับ 7 game templates และ Accessibility Feature Configuration ที่ปรับตามผู้เรียน เช่น TTS, captions, high contrast, single-switch, visual schedule และ sensory reduction ใช้เมื่อผู้ใช้ต้องการแปลงคำถามที่มีอยู่แล้วให้เป็นเกมเท่านั้น ไม่ใช้สำหรับดึงเนื้อหา OCR วิเคราะห์บทเรียน สร้างคำถาม หรือตรวจสอบความถูกต้องของคำถาม
---

# Accessible Game Template Generator

## คำสั่งสร้างเกมอัตโนมัติ (CLI Generator)

สามารถประกอบชุดคำถามเข้ากับเทมเพลตและระบบ UI ส่วนกลาง พร้อมสร้างภาพลายเส้นน่ารักมินิมอลได้ทันที:

```bash
node scripts/generate-game.js <question-bank.json> [template-id] [output.html] [disability]
```

ตัวอย่าง:
```bash
# สร้างเกมวิ่งเข้าเส้นชัยสำหรับเด็กบกพร่องทางร่างกาย (ปุ่มใหญ่พิเศษ + สวิตช์เดี่ยว)
node scripts/generate-game.js fixtures/fixture-a-question-bank.json finish-line-race game_race.html body

# สร้างเกมวิ่ง 3 ลู่สำหรับเด็กสมาธิสั้น (ลดสิ่งเร้า + คุมความเร็ว)
node scripts/generate-game.js fixtures/fixture-a-question-bank.json speedy-lane game_subway.html behavioral
```

---

## Prompt Architecture

ใช้สถาปัตยกรรม 3 ชั้นแยกจากกันอย่างเคร่งครัด:

1. **Template Mechanics** — กติกาการเล่น สถานะ การเปลี่ยนรอบ การควบคุม และข้อจำกัดของเกม
2. **Central UI Design System** — typography, layout, controls, contrast, motion, captions, feedback และ accessibility components
3. **Content Theme** — สี ภาพประกอบ motif ตัวละคร ฉาก และบรรยากาศที่สกัดจากเนื้อหา

อ่าน reference ตามลำดับที่จำเป็น:

- [prompt-architecture.md](references/prompt-architecture.md) — prompt และ contract ของแต่ละชั้น
- [accessibility-ui-profiles.json](references/accessibility-ui-profiles.json) — profile ตามผู้เรียน
- [game-ui-design-system.json](references/game-ui-design-system.json) — token กลางของ UI
- [content-theme-schema.json](references/content-theme-schema.json) — schema และ safety rules ของ Theme
- [gpt-design-pass.md](references/gpt-design-pass.md) — ใช้เฉพาะเมื่อเปิด design pass แบบ LLM

ห้ามให้ชั้น Theme หรือ UI เปลี่ยนคำถาม ตัวเลือก เฉลย feedback หรือ evidence จาก Question Bank

## GPT Design Pass (optional)

เปิดใช้ได้เมื่อ input มี `game_design.enabled: true` หรือผู้ใช้ขอให้ช่วยออกแบบ/ตกแต่งเกม โดยทำตาม Stage 2 และ Stage 3 ใน `references/prompt-architecture.md`

GPT Design Pass ใช้เพื่อสร้าง **presentation specification** เท่านั้น เช่น ธีม สี ฟอนต์ ฉาก ตัวละคร microcopy และแนวทาง animation/accessibility ห้ามใช้เพื่อสร้าง แก้ ตรวจซ้ำ หรืออนุมานคำถาม ตัวเลือก เฉลย `evidence` หรือข้อเท็จจริงจากแหล่งข้อมูล

หากต้องเรียก LLM ให้ใช้ Manus built-in LLM ตาม live model catalog และเลือกโมเดลที่รองรับ structured JSON output; ห้ามฝัง API key ในเกมหรือส่งคำถาม/หลักฐานไปยัง client runtime เกมที่ส่งออกต้องเล่นได้โดยไม่เรียก LLM และหาก LLM ใช้งานไม่ได้ให้ใช้ deterministic fallback theme พร้อมบันทึก warning ใน manifest

## ขอบเขตที่ชัดเจน

Skill นี้ทำเฉพาะ **รับข้อมูลคำถาม → เลือก template → ประกอบเกม → ตรวจการทำงานของเกม → ส่งออก HTML** เท่านั้น

ห้ามทำงานต่อไปนี้:

- ดึงข้อมูลจาก OKRP, URL, PDF หรือวิดีโอ
- OCR, ถอดเสียง หรือวิเคราะห์บทเรียน
- สรุปเนื้อหา หรือสร้างคำถามใหม่
- ตรวจว่าเฉลยตรงกับต้นฉบับหรือสร้าง evidence
- เติมคำถามที่ขาด หรือแก้ความหมายของคำถาม

หากข้อมูล input ไม่ครบหรือไม่ตรง schema ให้หยุดและแจ้ง error ห้ามเดาหรือสร้างข้อมูลทดแทน

## Input contract

รับ JSON ที่มีโครงสร้างขั้นต่ำดังนี้:

```json
{
  "schema_version": "1.0",
  "title": "ชื่อชุดคำถาม",
  "language": "th",
  "learner_types": ["ร่างกาย"],
  "template": "finish-line-race",
  "questions": [
    {
      "question_id": "q-001",
      "type": "mcq_single",
      "prompt": "คำถามที่พร้อมใช้",
      "choices": [
        {"id": "a", "text": "ตัวเลือก ก"},
        {"id": "b", "text": "ตัวเลือก ข"},
        {"id": "c", "text": "ตัวเลือก ค"}
      ],
      "answer": {"choice_ids": ["a"]},
      "status": "passed",
      "audio": {
        "prompt": null,
        "choices": {}
      }
    }
  ],
  "audio": {
    "enabled": true,
    "assets": {}
  },
  "accessibility_features": {
    "enabled": [],
    "disabled": [],
    "auto_apply_by_category": true,
    "manual_overrides": {}
  },
  "game_design": {
    "enabled": false,
    "architecture": "template_mechanics+central_ui+content_theme",
    "theme": null,
    "tone": null,
    "color_style": null,
    "character": null,
    "allow_content_changes": false
  },
  "source_context": {
    "title": "ชื่อเรื่องจาก Skill 1",
    "topic": "หัวข้อจาก Skill 1",
    "keywords": [],
    "theme_evidence": []
  }
}
```

`game_design` เป็น optional; เมื่อ `enabled` เป็น `true` ให้ถือว่า `allow_content_changes` ต้องเป็น `false` เสมอ หากผู้ใช้ขอเปลี่ยนเนื้อหาคำถาม ให้หยุดและแจ้งว่าเป็นงานของ Skill สร้าง/ตรวจคำถาม ไม่ใช่ Design Pass

`source_context` ใช้สร้าง Theme เท่านั้น ไม่ใช่แหล่งสร้างคำถาม และต้องมี `theme_evidence` หรือระบุ `theme_status: "fallback"` เมื่อไม่มี motif ที่ปลอดภัยพอ

`status` เป็นข้อมูลจาก Skill อื่น ห้ามตรวจความถูกต้องเชิงเนื้อหาใหม่ แต่ให้ฝังเฉพาะข้อที่มี `status: "passed"` เท่านั้น

ก่อนสร้างเกมให้ตรวจเฉพาะรูปแบบทางเทคนิค:

- JSON parse ได้
- มี `template`, `questions[]`, `question_id`, `prompt`, `answer`
- ตัวเลือกและจำนวนตัวเลือกตรงกับ template
- `answer.choice_ids` อ้างถึง choice ที่มีอยู่
- ไม่มี `question_id` ซ้ำ
- มีคำถามที่ใช้ได้อย่างน้อย 1 ข้อ

เมื่อเปิด GPT Design Pass ให้ตรวจเพิ่มว่า:

- ผลลัพธ์เป็น presentation specification ตาม schema ของ reference และ parse เป็น JSON ได้
- ไม่มี `question_id`, `prompt`, `choices`, `answer`, `evidence` หรือเนื้อหาคำถามใหม่ในผลลัพธ์
- ข้อความตกแต่งไม่อ้างข้อเท็จจริงที่ไม่มีอยู่ใน input
- มี fallback หาก LLM ล้มเหลว, unavailable หรือคืน JSON ไม่ตรง schema

## Staged Build Prompt

ทำงานตาม 5 stages นี้ ห้ามรวม prompt จนทำให้ mechanics, UI และ theme ปะปนกัน:

### Stage 0 — Deterministic Input Gate

ตรวจ Question Bank, selected template, `status: "passed"`, feature keys, learner profile และ input fields ก่อนเรียก LLM หากไม่ผ่านให้หยุด ห้ามสร้างข้อมูลทดแทน

สร้าง immutable snapshot/hash ของ `question_id`, prompt, choices, answer, feedback และ evidence ก่อนเริ่มประกอบเกม

### Stage 1 — Template Mechanics Adapter

สร้าง `mechanics_spec` จาก registry ของ template ที่เลือกเท่านั้น โดยกำหนด:

- states และ transitions ของเกม
- input controls และ keyboard mapping
- pause/resume และ progress behavior
- scoring/reward trigger ที่ไม่เปลี่ยนเนื้อหา
- template constraints และ mechanics QA rules

ห้าม Stage นี้กำหนดสี ฟอนต์ ภาพ ฉาก ตัวละคร Theme หรือแก้คำถาม

### Stage 2 — Central UI Design System Resolver

รวม profile จาก `accessibility-ui-profiles.json`, token จาก `game-ui-design-system.json`, `learner_types` และ `applied_features` เป็น `ui_spec`

ลำดับความสำคัญเมื่อขัดแย้งกัน:

```text
ความปลอดภัย/Accessibility
> feature ที่ผู้ใช้เปิดเอง
> learner profile
> Central UI defaults
> Content Theme
```

ห้าม Stage นี้สร้างหรือแก้ข้อความคำถาม ตัวเลือก เฉลย feedback และ evidence

### Stage 3 — Content Theme Adapter

สร้าง `theme_spec` จาก `source_context` และ `theme_evidence` เท่านั้น โดยกำหนด palette, visual motifs, background style, character style และ motion style ให้เข้ากับเนื้อหา

ต้องผ่าน contrast/sensory validation ก่อนใช้จริง ถ้า source ไม่มี theme evidence ให้ใช้ neutral fallback และบันทึก warning

Theme ห้ามเป็นตัวกำหนดคำตอบ ห้ามใช้สีอย่างเดียวเป็นสัญญาณ และห้ามเพิ่มข้อเท็จจริง ตัวละคร สถานที่ หรือวัตถุเชิงการศึกษาที่ไม่มีใน source

### Stage 4 — HTML Composer

ประกอบ `mechanics_spec + ui_spec + theme_spec + passed Question Bank` เป็น HTML เดี่ยว:

- mechanics ควบคุม state/interaction
- UI ใช้ shared components และ CSS tokens
- Theme ใช้ CSS variables และ asset slots
- Question Bank เป็น immutable content payload
- ไม่ส่ง Question Bank หรือ evidence ไปยัง LLM/client เพิ่มเติมเกินข้อมูลที่ฝังในเกม

### Stage 5 — QA and Immutability Gate

ตรวจ snapshot/hash ของคำถามและเฉลยหลัง build ต้องตรงกับก่อน build หากเปลี่ยนแม้แต่ข้อเดียวให้ fail ห้ามซ่อมเนื้อหาภายใน Skill 3

## Template routing

ผู้ใช้เลือก `template` ได้ 1 แบบต่อการสร้างเกม หากระบุทั้ง `learner_types` และ `template` ที่ไม่ตรงกัน ให้แจ้งความไม่สอดคล้องและหยุดรอการยืนยัน

| template | ผู้เรียน | input ที่ต้องใช้ |
|---|---|---|
| `wave_play_ar_world` | มองเห็น | `mcq_single`, 2 ตัวเลือก, keyboard ซ้าย/ขวา, audio narration |
| `fill-blank` | อ่านเขียน | `fill_blank`, ช่องกรอก, คำตอบที่เตรียมไว้ใน input |
| `memory-card-matching` | ได้ยิน | `matching`, คู่ข้อมูล, ใช้ข้อความ/ไอคอน ไม่พึ่งเสียง |
| `categorize` | สติปัญญา | `categorize`, รายการและหมวดปลายทาง |
| `finish-line-race` | ร่างกาย | `mcq_single`, 3–4 ตัวเลือก, 10 ข้อพอดี |
| `subway-correct-lane` | สมาธิสั้น | `mcq_single`, 3 ตัวเลือก, 3 lane |
| `fishing-correct-answer` | ออทิสติก | `mcq_single`, 2–3 ตัวเลือก, layout คงที่ |

## Central UI Design System

โหลด token จาก `references/game-ui-design-system.json` และ profile จาก `references/accessibility-ui-profiles.json` แทนการกำหนดหน้าตาแยกในแต่ละ template ใช้เฉพาะฟีเจอร์ที่จำเป็นต่อการเล่นเกมแบบ HTML เดี่ยว ไม่เพิ่ม dependency หรืออุปกรณ์เฉพาะทาง:

- responsive ตั้งแต่ mobile ถึง desktop
- semantic HTML, heading hierarchy, accessible name, `focus-visible` และ logical tab order
- ใช้ keyboard และ click/touch ได้ทุกเกม; ห้ามบังคับ drag
- ปุ่มและพื้นที่กดขนาดใหญ่ โดยเฉพาะเกมสำหรับผู้เรียนด้านร่างกาย
- contrast สูง ไม่ใช้สีเป็นสัญญาณเดียว และมีตัวควบคุมขนาดตัวอักษร 100/125/150%
- ข้อความ คำถาม ตัวเลือก คำสั่ง และ feedback มี text alternative เสมอ
- feedback ทันทีด้วยข้อความและ `aria-live`
- ปุ่มเริ่ม หยุด/พัก เล่นใหม่ ปิดเสียง และอ่านซ้ำ
- ไม่มี timer บังคับหรือการกดเร็ว; ผู้เรียนหยุดและเล่นต่อได้ทุกเมื่อ
- รองรับ `prefers-reduced-motion` และมี low-stimulation toggle แบบง่าย
- ไม่มี flashing, vibration, forced autoplay หรือการเปลี่ยนหน้าจอฉับพลัน
- แสดงข้อผิดพลาดที่เข้าใจง่ายและให้ลองใหม่ได้
- **Cute Minimalist Line-Art Illustrations:** ภาพประกอบเวกเตอร์ SVG ลายเส้นมินิมอลน่ารัก (Kawaii/Minimalist Doodle) ขอบมนมน สีพาสเทลคลีน ไม่ฉูดฉาด ปรับตามหมวดหมู่เนื้อหา (ทะเล/สุขภาพ/วิทยาศาสตร์/ประวัติศาสตร์/มาสคอต) ไม่มี dependency ภายนอก และลดสิ่งเร้า (Low sensory overload)

ไม่รวมในรอบนี้: วิดีโอหรืออวาตาร์ภาษามือ, การตั้งค่าความไวอุปกรณ์, การ remap ปุ่มแบบซับซ้อน, vibration/haptics, เสียงคนคุ้นเคย และ Hint หลายระดับ ส่วน Single Switch, feedback/reward, visual schedule และ fixed character ให้ทำตาม feature configuration ด้านล่าง

## Shared Feature Configuration

ใช้ registry และ key เดียวกับ Question Generation Skill:

```json
[
  {"key":"tts","autoCategories":["visual","intellectual","autism","behavioral","ld"]},
  {"key":"highContrastLargeFont","autoCategories":["visual","autism","ld"]},
  {"key":"subtitlesVisualFirst","autoCategories":["hearing"]},
  {"key":"singleSwitchScanning","autoCategories":["physical"]},
  {"key":"fewChoicesStart2","autoCategories":["intellectual","autism"]},
  {"key":"instantFeedbackReward","autoCategories":["visual","hearing","physical","behavioral","intellectual","autism","ld"]},
  {"key":"visualSchedule","autoCategories":["hearing","intellectual","autism"]},
  {"key":"sensoryReductionMode","autoCategories":["autism","behavioral","ld"]},
  {"key":"friendlyFixedCharacter","autoCategories":["intellectual","autism"]},
  {"key":"dyslexiaFriendlyFont","autoCategories":["ld"]}
]
```

คำนวณ `applied_features` ตามลำดับ: เปิดเอง (`enabled`) → auto category จาก `learner_types` → `manual_overrides` ท้ายสุด โดย `disabled` ปิดเฉพาะค่า auto; ถ้าผู้ใช้เปิดและปิด key เดียวกันโดยตรง ให้หยุดถาม ไม่เดา

แปลง learner type เพื่อ auto category ได้ดังนี้: มองเห็น=`visual`, ได้ยิน=`hearing`, ร่างกาย=`physical`, สติปัญญา=`intellectual`, สมาธิสั้น=`behavioral`, ออทิสติก=`autism`, อ่านเขียน=`ld`

ใช้ CSS variables เพื่อแก้ theme ได้ง่าย:

```css
:root {
  --bg: #f7f9fc;
  --surface: #ffffff;
  --text: #172033;
  --muted: #526176;
  --primary: #2457d6;
  --success: #176b3a;
  --danger: #a12828;
  --focus: #ffb000;
  --radius: 18px;
  --motion: 180ms;
  --font-scale: 1;
}
body { font-size: calc(1rem * var(--font-scale)); line-height: 1.6; }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 1ms !important; transition-duration: 1ms !important; }
}
```

## Content Theme Adapter

ให้ Theme อิงจาก `source_context` มากกว่า template mechanics แต่ต้องผ่าน Accessibility UI Resolver:

- สุขภาพ: ใช้โทนสะอาด นุ่ม และ motif ที่ source รองรับ เช่น น้ำ แก้วน้ำ หรือสัญลักษณ์สุขภาพเมื่อมีหลักฐาน
- ธรรมชาติ/ทะเล: ใช้โทนฟ้าและ motif จาก source ที่เห็นหรือระบุจริง
- ประวัติศาสตร์: ใช้ texture/สีตามยุคได้เมื่อ source ระบุบริบทเพียงพอ
- เนื้อหาอื่น: ใช้ neutral fallback หากไม่มีหลักฐาน theme ที่ชัดเจน

ตรวจทุก Theme ด้วยกฎต่อไปนี้:

- Contrast ของ text/UI ต้องผ่าน token กลางและไม่ใช้สีเดียวบอกความถูกผิด
- ห้ามใช้ flashing, forced autoplay หรือ motion ที่ขัดกับ sensory reduction
- ภาพทุกภาพต้องมี alt text และห้ามเป็นเงื่อนไขเดียวในการตอบ
- ตัวละครและฉากเป็น presentation เท่านั้น ไม่เพิ่มความรู้ใหม่
- Theme สามารถถูก override โดย accessibility profile หรือ feature ได้เสมอ

เก็บผลไว้ใน `theme_spec` พร้อม `theme_status: applied|fallback|rejected` และ `theme_evidence`

## Template behavior

### 1. `wave_play_ar_world`

- อ่านคำถามและตัวเลือกด้วยเสียงหลังผู้ใช้กดเริ่ม
- ตอบด้วย `ArrowLeft` / `ArrowRight` หรือปุ่มบนหน้าจอ
- ใช้ 2 ตัวเลือกเท่านั้น
- มีข้อความตัวเลือกและ feedback เป็นทางเลือกทดแทนเสียงเสมอ
- ห้ามให้การมองเห็นเป็นวิธีตอบเพียงทางเดียว

### 2. `fill-blank`

- แสดง prompt ที่มีช่องกรอกจาก input
- ตรวจรูปแบบคำตอบตาม `accepted_answers` ที่ input ให้มาเท่านั้น
- รองรับ Enter, keyboard focus, อ่านโจทย์ซ้ำ และเปิด/ปิดเสียง
- ห้ามสร้าง synonym หรือแก้คำตอบเอง

### 3. `memory-card-matching`

- สร้างการ์ดจาก `pairs[]`
- เปิดครั้งละ 2 ใบ จับคู่แล้วคงสถานะเปิด
- feedback ต้องเป็นข้อความ/ไอคอน ไม่พึ่งเสียง
- ต้องมีปุ่มเลือกแทน drag และมีลำดับคีย์บอร์ดที่คาดเดาได้

### 4. `categorize`

- แสดงรายการและหมวดจาก input
- รองรับ click/keyboard และให้ drag เป็นทางเลือกเท่านั้น
- แสดงทีละรายการหรือกลุ่มเล็ก ลด cognitive load
- ไม่เพิ่มหมวดหรือจัดรายการใหม่จากการอนุมาน

### 5. `finish-line-race`

- ใช้ 10 ข้อพอดี
- ใช้ 3–4 ตัวเลือกต่อข้อ
- ตอบถูกให้ตัวละครขยับไปข้างหน้า ตอบผิดแสดง feedback แล้วไปต่อได้
- ไม่บังคับจับเวลา การกดเร็ว หรือการลาก
- ปุ่มและพื้นที่กดต้องใหญ่ เหมาะกับการควบคุมด้วย keyboard หรือ touch

### 6. `subway-correct-lane`

- ใช้ 3 ตัวเลือกและ 3 lane
- ตอบด้วย Arrow keys, ปุ่ม หรือ click
- รอบสั้น โจทย์อยู่ตำแหน่งคงที่ และมี pause
- ลด background motion และมี low-stimulation mode
- ห้ามใช้ flashing, timer บังคับ หรือสิ่งรบกวนที่ไม่จำเป็น

### 7. `fishing-correct-answer`

- ใช้ 2–3 ตัวเลือกเป็นปลา/ปุ่ม
- ลำดับทุกข้อคงที่: แสดงโจทย์ → เลือก → feedback → ไปต่อ
- layout, ขนาด control และตำแหน่งคำสั่งต้องคงที่
- มี low-stimulation mode และปิด motion ได้
- เสียงเป็นตัวเลือก ไม่ใช่ข้อกำหนดในการเล่น

## Audio and caption behavior

หาก `audio.enabled` เป็น true:

1. ใช้ไฟล์ใน `audio.assets` หากมี
2. หากไม่มีไฟล์ ให้ใช้ browser `SpeechSynthesis` เป็น fallback
3. พากย์คำถาม ตัวเลือก คำสั่ง สถานะ และ feedback ที่เป็นข้อความได้ โดยผู้ใช้ต้องเปิด/ปิดได้
4. ทุกเสียงต้องมี caption/transcript ที่มองเห็นได้หรือเปิดดูได้
5. ต้องมีปุ่มอ่านซ้ำและหยุด
6. ห้าม autoplay ก่อน user gesture
7. ต้องมีข้อความทดแทนเสียงทุกครั้ง

ห้ามสร้างหรือแก้เนื้อหาคำถามหรือ transcript ใน Skill นี้ หากไม่มี audio asset หรือเสียงอ่านไม่ได้ ให้เกมยังเล่นได้ด้วยข้อความและบันทึก warning ใน manifest

## Minimal settings contract

ฝังแผงตั้งค่าเล็ก ๆ ในเกม โดยมีเฉพาะ:

```json
{
  "accessibility": {
    "audio_enabled": true,
    "captions_enabled": true,
    "font_scale": 1,
    "high_contrast": false,
    "reduced_motion": false,
    "low_stimulation": false,
    "auto_read": false
  }
}
```

กฎ:

- ค่าเริ่มต้นต้องเล่นได้โดยไม่พึ่งเสียง
- `auto_read` ต้องปิดเป็นค่าเริ่มต้นเพื่อหลีกเลี่ยง autoplay
- `high_contrast`, `font_scale`, `reduced_motion` และ `low_stimulation` ต้องเปลี่ยนได้ทันทีโดยไม่รีโหลดหน้า
- ไม่สร้างหน้าตั้งค่าซับซ้อนหรือฟีเจอร์ที่ต้องใช้ hardware เฉพาะ ยกเว้น `singleSwitchScanning` ที่ใช้ keyboard/touch มาตรฐาน

## Feature Runtime Rules

เปิดใช้เฉพาะ feature ที่อยู่ใน `applied_features` และมีข้อมูลรองรับใน question set:

- `tts`: อ่านคำสั่ง คำถาม ตัวเลือก สถานะ และ feedback ด้วย SpeechSynthesis หรือ audio asset; มีปุ่มเปิด/ปิด อ่านซ้ำ และหยุด; ไม่ autoplay ก่อน user gesture
- `highContrastLargeFont`: เปิด WCAG AAA contrast theme และปุ่มปรับตัวอักษรอย่างน้อย 100/125/150%; ห้ามใช้สีเป็นสัญญาณเดียว
- `subtitlesVisualFirst`: แสดง caption ของทุกเสียงและคำสั่งข้อความตลอดเวลา; เกมต้องเล่นได้โดยปิดเสียง และห้ามใช้เสียง/แสงกะพริบเป็นคำตอบเพียงทางเดียว
- `singleSwitchScanning`: วน focus ตาม `interaction_hints.scan_order` อัตโนมัติ ใช้ `Space` ยืนยัน และให้แตะ/keyboard แทน pointer ได้; มีปุ่มหยุด scanning
- `fewChoicesStart2`: ใช้จำนวนตัวเลือกต่ำสุดที่ template อนุญาต; ห้ามตัดตัวเลือกของ input หากทำให้เฉลยกำกวม และบันทึก warning เมื่อ template บังคับ 3–4 ตัวเลือก
- `instantFeedbackReward`: แสดง feedback ทันทีแบบข้อความ พร้อมดาว/คะแนนหรือภาพฉลองแบบไม่บังคับ; ปิดภาพเคลื่อนไหวได้เมื่อ reduced motion/low stimulation เปิด
- `visualSchedule`: แสดงแถบขั้นตอนจาก `visual_schedule` หรือคำนวณจากลำดับข้อ; ระบุข้อปัจจุบันและจำนวนที่เหลือด้วยข้อความ ไม่ใช้สีอย่างเดียว
- `sensoryReductionMode`: ใช้สีอ่อน ลด animation/เสียงพื้นหลัง/สิ่งเคลื่อนไหว ตัด flashing และไม่ใช้เอฟเฟกต์ที่ทำให้สับสน
- `friendlyFixedCharacter`: ใช้ตัวละครเดียวตลอดเกม สีหน้าเป็นมิตร; ตอบผิดใช้ feedback ที่ไม่ข่มขู่ และห้ามสลับตัวละครโดยไม่มี input
- `dyslexiaFriendlyFont`: ใช้ฟอนต์อ่านง่าย line-height กว้าง ไม่ใช้ตัวเอียง/ขีดเส้นใต้กับข้อความคำถาม และรักษาตำแหน่งคำสั่งให้คงที่

ถ้า Question Bank ไม่มี payload ที่ feature ต้องใช้ ให้ใช้ fallback ที่ปลอดภัย เช่น สร้าง caption จากข้อความที่มีอยู่หรือปิด feature นั้น พร้อมบันทึก warning ใน manifest ห้ามแต่งเนื้อหาคำถามใหม่

## Output contract

ส่งออกอย่างน้อย:

- `game.html` — ไฟล์เกมเดี่ยวที่ฝัง CSS, JavaScript และข้อมูลคำถามที่ผ่าน status แล้ว
- `game-manifest.json` — metadata ทางเทคนิคของเกมและผล QA ของการประกอบ template
- เมื่อเปิด GPT Design Pass ให้ manifest ระบุ `gpt_design_pass` (`applied|fallback|disabled`), `gpt_design_theme` และเหตุผลใน `feature_warnings` หากใช้ fallback หรือปิดขั้นตอน

ตัวอย่าง manifest:

```json
{
  "schema_version": "1.0",
  "template": "finish-line-race",
  "learner_types": ["ร่างกาย"],
  "question_ids": ["q-001", "q-002"],
  "audio_status": "generated|browser-tts-fallback|disabled",
  "architecture": "template_mechanics+central_ui+content_theme",
  "mechanics_spec": {
    "template_id": "finish-line-race",
    "states": [],
    "controls": [],
    "constraints": []
  },
  "ui_spec": {
    "profile_ids": [],
    "tokens_source": "references/game-ui-design-system.json",
    "feature_resolution": {}
  },
  "theme_spec": {
    "theme_status": "applied|fallback|rejected",
    "theme_name": "neutral",
    "theme_evidence": [],
    "contrast_validated": true
  },
  "content_integrity": {
    "input_content_hash": "sha256:...",
    "output_content_hash": "sha256:...",
    "unchanged": true
  },
  "gpt_design_pass": "applied|fallback|disabled",
  "gpt_design_theme": null,
  "requested_features": [],
  "applied_features": [],
  "feature_warnings": [],
  "accessibility": {
    "captions": true,
    "font_scale_control": true,
    "high_contrast": true,
    "keyboard_and_touch": true,
    "single_switch_scanning": false,
    "instant_feedback_reward": false,
    "visual_schedule": false,
    "friendly_fixed_character": false,
    "dyslexia_friendly_font": false,
    "pause_without_timer": true,
    "reduced_motion": true,
    "low_stimulation": true
  },
  "qa": {
    "passed": [],
    "warnings": [],
    "failed": []
  }
}
```

ห้ามส่งไฟล์เกมหากมี `failed` ที่ทำให้เล่นไม่ได้ เช่น JSON ฝังไม่ได้, เฉลยอ้างถึง choice ที่ไม่มี, template ไม่ตรง schema หรือเกิด JavaScript error หลัก

## Technical QA

ตรวจเฉพาะเกมและการประกอบ template:

- เปิด `game.html` ได้
- เกมเริ่ม เล่นต่อ ตรวจคำตอบ และจบเกมได้
- ฝังเฉพาะคำถาม `status: "passed"`
- ไม่มี `question_id` ซ้ำ
- จำนวนข้อและจำนวนตัวเลือกตรงกับ template
- keyboard navigation และ focus ทำงาน
- ปุ่มเสียงเปิด/ปิด/อ่านซ้ำทำงาน หรือมี fallback warning
- caption/transcript ของเสียงเปิดดูได้
- font scale, high contrast, reduced motion และ low-stimulation toggle ทำงาน
- เมื่อเปิด `singleSwitchScanning` มี scan order, Space activation และหยุด scanning ได้
- เมื่อเปิด `instantFeedbackReward` มี feedback ทันทีและปิด animation ได้
- เมื่อเปิด `visualSchedule` แสดงข้อปัจจุบัน/ทั้งหมดและจำนวนที่เหลืออย่างถูกต้อง
- เมื่อเปิด `friendlyFixedCharacter` ตัวละครคงที่และ feedback ไม่ข่มขู่
- เมื่อเปิด `dyslexiaFriendlyFont` ไม่มีตัวเอียง/ขีดเส้นใต้ในข้อความคำถามและ line-height อ่านได้
- เมื่อเปิด `fewChoicesStart2` ใช้จำนวนตัวเลือกต่ำสุดตาม template หรือมี warning
- `aria-live`, label และ accessible name มีครบ
- contrast, responsive และ reduced motion ทำงาน
- ไม่มี console error ที่ทำให้เล่นไม่ได้
- ไม่มี network dependency ที่จำเป็น หากระบุว่า self-contained
- mechanics ใน HTML ตรงกับ `mechanics_spec` ของ template ที่เลือก
- UI ใช้ central tokens และ learner profile ไม่กำหนดซ้ำแบบขัดแย้งใน template
- theme มี `theme_evidence` หรือระบุ fallback อย่างชัดเจน
- contrast/theme safety ผ่านหลัง theme ถูก resolve
- `input_content_hash` ตรงกับ `output_content_hash`; ห้ามแก้ prompt, choices, answer, feedback หรือ evidence

เมื่อพบปัญหาที่เกิดจากเนื้อหาคำถามหรือเฉลย ให้รายงาน `input_error` และส่งกลับไปยัง Skill สร้าง/ตรวจคำถาม ห้ามแก้เองใน Skill นี้
