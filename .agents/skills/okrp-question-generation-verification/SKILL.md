---
name: okrp-question-generation-verification
description: สร้างและตรวจสอบชุดคำถามการเรียนรู้ (Question Bank Schema v2.0 และ Universal Format) จากเนื้อหาบทเรียน OKRP ที่ผ่านการสกัดแล้ว รองรับ 7 Game Templates และกลุ่มผู้เรียน 7 กลุ่ม พร้อมระบบตรวจสอบหลักฐาน (Evidence Verification)
---

# OKRP Question Generation & Verification Skill (v2.0)

## ขอบเขตความรับผิดชอบ (Scope)
Skill นี้รับหน้าที่ **รับข้อมูลแก่นความรู้บทเรียน (จาก Skill ①) → วิเคราะห์ความเหมาะสมต่อกลุ่มผู้เรียน → สร้างชุดคำถามที่สอดคล้องกับ 7 Game Templates → ตรวจสอบความถูกต้องและหลักฐานอ้างอิง (Evidence Verification) → ส่งออก Question Bank และ Universal Format (Schema v2.0)** ให้แก่ Skill ③ ผ่าน `scripts/adapt-questions.js` และ `scripts/validate-questions.js`

---

## สถาปัตยกรรมและการอ้างอิงไฟล์
- `references/game-registry.json` — ทะเบียนและข้อกำหนดเฉพาะของทั้ง 7 Canonical Games
- `references/question-schema.json` — Universal Question Format Schema
- `scripts/adapt-questions.js` — สคริปต์แปลงชุดคำถาม
- `scripts/validate-questions.js` — สคริปต์ตรวจคุณภาพคำถาม 12 ข้อ

---

## 7 Canonical Games & Registry (ตาม game-registry.json)

| game ID | ชื่อเกมทางการ | template_id เดิม | type | จำนวนข้อ/ไอเทม | ตัวเลือก | คุณลักษณะเฉพาะ |
| :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| `speedy-lane` | Speedy Lane: Right Way Runner | `subway-correct-lane` | `mcq` | 5–10 ข้อ | 3 | คำถามกระชับ อ่านเร็ว ตัวเลือกสั้นที่สุด ($\le 4$ คำ) |
| `hook-catch` | Hook & Catch: Matching Fish | `fishing-correct-answer` | `mcq` | 5–10 ข้อ | 2–3 | ตัวเลือกลดสิ่งเร้า ไม่มีความกดดันเวลา |
| `wave-play` | Wave & Play: AR World | `wave_play_ar_world` | `mcq` | 5–10 ข้อ | 2 | มี `alt_input`: `{tap: true, audio_position: ["ซ้าย","ขวา"]}` |
| `step-run` | Step & Run: Finish Line Trivia | `finish-line-race` | `mcq` | 5–10 ข้อ (อย่างน้อย 5 ข้อ) | 3–4 | คำถามอ่านง่าย ปุ่มกดขนาดใหญ่ ไม่ล็อกตายตัวที่ 10 ข้อ |
| `logic-match` | Logic Match: Categorize & Win | `categorize` | `categorize` | อย่างน้อย 5 รายการ | 2–4 หมวด | ระบุหมวดหมู่ชัดเจน จำแนกได้เด็ดขาด |
| `memory-pair` | Memory Pair | `memory-card-matching` | `matching` | อย่างน้อย 5 คู่ | - | สื่อสารด้วยภาพเป็นหลัก (Visual-First) |
| `little-writer` | Little Writer: Fill the Blanks | `fill-blank` | `fill_blank` | 5–10 ข้อ (อย่างน้อย 5 ข้อ) | 2–4 ตัวเลือก | ประโยคเว้นช่องว่าง `___` คำตอบต้องอยู่ใน quote |

---

## จำนวนขั้นต่ำ (ล็อก)
- **ต้องสร้างอย่างน้อย 5 ข้อ/คู่/รายการต่อเกม** (Logic Match = อย่างน้อย 5 รายการใน 2 หมวดขึ้นไป, Memory Pair = อย่างน้อย 5 คู่)
- กระจายให้ครอบคลุมต้น กลาง ท้ายเนื้อหา ไม่เกิน 2 ข้อต่อหนึ่งหัวข้อย่อย
- หากแนวคิดที่แตกต่างมีไม่ถึง 5 ให้ทำตามลำดับนี้:
  1. **(ก) ถามแนวคิดเดิมจาก "มุมมองต่างกัน"** ได้ไม่เกิน 1 ข้อต่อแนวคิด เช่น ถามความหมาย / ถามหน้าที่ / ถามตัวอย่าง โดยทุกข้อต้องมี quote คนละช่วง หรือถามคนละประเด็นของ quote เดียวกัน และห้ามเฉลยหรือตัวเลือกซ้ำกัน พร้อมระบุ `"derived_from": "q-00X"` ชัดเจน
  2. **(ข) ถ้ายังไม่ถึง 5 ให้ส่ง `status = "partial"`** พร้อมระบุจำนวนจริงและเหตุผลที่เนื้อหาไม่เพียงพอ
  3. **(ค) ถ้าเกมไม่เหมาะกับเนื้อหา** (เช่น ไม่มีคู่ให้จับ หรือไม่มีหมวดตั้งแต่ 2 หมวดขึ้นไป) ให้ตอบ `status = "unsupported"` พร้อมเหตุผล
- **ห้ามเพิ่มจำนวนด้วยการเปลี่ยนถ้อยคำของข้อเดิม ห้ามเติมความรู้นอกต้นฉบับ ห้ามสร้างคู่หรือหมวดเทียม**
- ถ้าตัดข้อที่ไม่ผ่านการตรวจแล้วเหลือต่ำกว่า 5 ให้สร้างเพิ่มจนครบ 5 หรือรายงาน `partial`

---

## ฟอร์แมตกลาง (Universal Question Format)

โครงสร้างคำถามมาตรฐานตาม `question-schema.json`:
```json
{
  "question_id": "q-001",
  "game": "speedy-lane",
  "type": "mcq",
  "prompt": "โจทย์สั้น ไม่เกิน 15 คำ",
  "audio_script": "ข้อความอ่านออกเสียง ถ้าไม่ใส่ใช้ prompt",
  "skill_tag": "หัวข้อ/ทักษะ",
  "difficulty": 1,
  "evidence": [
    {
      "segment_id": "seg-01",
      "quote": "ข้อความอ้างอิงจากบทเรียนต้นฉบับ",
      "locator": {"page": 1, "paragraph": 1}
    }
  ],
  "status": "passed",
  "payload": {
    "choices": [
      {"id": "1", "text": "ตัวเลือก 1"},
      {"id": "2", "text": "ตัวเลือก 2"},
      {"id": "3", "text": "ตัวเลือก 3"}
    ],
    "answer": {"choice_ids": ["1"]},
    "feedback": {
      "correct": "ถูกต้อง เก่งมาก",
      "incorrect": "ยังไม่ถูก ลองใหม่อีกครั้ง"
    },
    "explanation": "คำอธิบายเสริม"
  }
}
```

### โครงสร้าง Payload ตาม Type:
- **`mcq`**: `choices:[{id,text}]`, `answer:{choice_ids:[]}`, `feedback:{correct,incorrect}`, `explanation`
  *(กรณี `wave-play` เพิ่ม `alt_input:{tap:true, audio_position:["ซ้าย","ขวา"]}`)*
- **`fill_blank`**: `sentence_with_blank`, `accepted_answers:[]`, `word_bank:[]`, `hint`
- **`matching`**: `pairs:[{pair_id, left:{text,type}, right:{text,type}, evidence:[]}]`
- **`categorize`**: `categories:[{category_id,name}]`, `items:[{item_id,text,correct_category_id}]`

---

## กฎการตรวจสอบคุณภาพ 12 ข้อ (Verification Gate)
ตรวจสอบผ่าน `node validate-questions.js <file> [game]`:
1. **Evidence Check**: ทุกข้อมี evidence อย่างน้อย 1 รายการ ที่มี `segment_id` + `quote` + `locator` ครบถ้วน
2. **Passed Status**: ส่งต่อให้เกมเฉพาะข้อที่สถานะเป็น `"passed"` เท่านั้น
3. **MCQ Validity**: มีคำตอบถูกเพียงข้อเดียว, `answer.choice_ids` อ้างอิง ID ที่มีอยู่จริง, จำนวนตัวเลือกตรงตาม registry
4. **No Duplicate IDs**: ไม่มี `question_id`, `choice_id`, `pair_id`, หรือ `item_id` ซ้ำกัน
5. **Length Constraints**: `prompt` ไม่เกิน 15 คำ, ตัวเลือกไม่เกิน 4 คำ (`speedy-lane` สั้นที่สุด)
6. **No Absolutes/Forbidden Words**: ห้ามใช้ "ทุกข้อถูก", "ไม่มีข้อใดถูก", "เสมอ", หรือ "ที่สุด" (เว้นแต่มีหลักฐานตรงในบทเรียน)
7. **Answer Distribution**: เฉลยคำตอบไม่ซ้ำตำแหน่งเดิมเกิน 2 ข้อติดกัน (3 ข้อขึ้นไปเตือน warning)
8. **Matching 1-to-1**: คู่จับคู่ไม่มี left/right ซ้ำกัน และจับคู่แบบ 1 ต่อ 1 เท่านั้น
9. **Categorize Integrity**: มีหมวดหมู่อย่างน้อย 2 หมวด ทุก item อ้างอิง `correct_category_id` ที่มีอยู่จริง
10. **Fill-in Grounding**: ทุกคำใน `accepted_answers` ต้องปรากฏใน `evidence.quote`
11. **Wave-Play Alt-Input**: ต้องระบุ `alt_input` รองรับการแตะและระบุตำแหน่งเสียง
12. **Visual-First Memory**: `memory-pair` ไม่พึ่งพาเสียงเป็นข้อมูลหลักในการตอบ

---

## การแปลงและการตรวจสอบอัตโนมัติ (CLI Pipeline)

```bash
# 1. แปลง Question Bank เป็นชุดคำถามของแต่ละเกม
node scripts/adapt-questions.js <question-bank.json> [output-dir]

# 2. ตรวจสอบคุณภาพคำถาม
node scripts/validate-questions.js <game-input-file.json> [game-id]
```
