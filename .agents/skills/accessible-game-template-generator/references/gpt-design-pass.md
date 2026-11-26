# GPT Design Pass

ใช้เอกสารนี้เฉพาะเมื่อ `game_design.enabled` เป็น `true` หรือผู้ใช้ขอให้ออกแบบ/ตกแต่งเกม

## เป้าหมาย

สร้างคำแนะนำด้าน presentation สำหรับเกมที่ประกอบจาก Question Bank ที่ผ่านการตรวจแล้ว โดยไม่เปลี่ยนสาระการเรียนรู้และไม่เพิ่ม network dependency ให้เกมที่ส่งออก

## ลำดับการทำงาน

1. อ่าน `question-bank.json` และเลือกเฉพาะ `questions` ที่มี `status: "passed"` ห้ามเปิด URL หรือดึง source ใหม่
2. อ่าน `template`, `learner_types`, `accessibility_features` และ `game_design`
3. ถ้าจะเรียก Manus built-in LLM ให้ตรวจ live model catalog ก่อนทุกครั้ง เลือกโมเดลที่รองรับ structured JSON output และกำหนด `model` ชัดเจน ห้าม hardcode model id จากความจำ
4. ส่งเฉพาะ metadata ที่จำเป็นต่อการออกแบบและตัวอย่างข้อความที่มีอยู่แล้วใน input; ไม่ส่ง credential และไม่ส่งข้อมูลที่ไม่จำเป็น
5. ขอผลลัพธ์ตาม JSON schema ด้านล่าง โดยกำชับ `allow_content_changes: false`
6. ตรวจ JSON, ตรวจคำต้องห้าม และตรวจว่าผลลัพธ์ไม่มีข้อมูลคำถาม/เฉลยใหม่
7. ใช้ผลลัพธ์เป็น design tokens และ presentation copy เท่านั้น แล้วประกอบ template
8. หากขั้นตอนใดล้มเหลว ให้ใช้ deterministic fallback และเพิ่ม `gpt_design_pass` ใน `feature_warnings` หรือ `qa.warnings`

## สิ่งที่อนุญาตให้สร้าง

- ชื่อธีมและคำอธิบายบรรยากาศ
- palette และ CSS design tokens
- ฟอนต์และลำดับขนาดตัวอักษร
- แนวทางฉาก/ตัวละคร/ไอคอนที่ไม่อ้างข้อเท็จจริงใหม่
- ข้อความตกแต่ง เช่น title, start label, pause label และ success/friendly feedback ที่ไม่เฉลยเนื้อหา
- แนวทาง animation ที่สอดคล้องกับ reduced-motion และ sensory reduction
- แนวทางจัดวาง control, focus และ visual hierarchy

## สิ่งต้องห้าม

ห้ามให้ผลลัพธ์มีหรือทำสิ่งต่อไปนี้:

- สร้างหรือแก้ prompt, choices, answer, accepted answers, pairs, categories หรือ evidence
- เพิ่มคำถามใหม่ ตัดคำถาม หรือเปลี่ยนลำดับเพื่อเปลี่ยนความหมาย
- สร้างคำใบ้เชิงเนื้อหาที่ไม่ได้อยู่ใน Question Bank
- อ้างชื่อบุคคล สถานที่ ตัวเลข หรือข้อเท็จจริงนอก input
- ใส่ API key, token, cookie หรือ URL ลับลงในเกม
- บังคับเรียก LLM ระหว่างเล่นเกม
- ใช้ flashing, autoplay, forced timer หรือ animation ที่ขัดกับ accessibility rules

## Input ที่ส่งให้ LLM

ใช้โครงสร้างย่อดังนี้ และตัดข้อมูลที่ไม่จำเป็นออก:

```json
{
  "template": "finish-line-race",
  "title": "ชื่อชุดคำถาม",
  "language": "th",
  "learner_types": ["ร่างกาย"],
  "applied_features": ["instantFeedbackReward"],
  "game_design": {
    "theme": "อวกาศและแรงโน้มถ่วง",
    "tone": "สนุก เป็นมิตร เหมาะกับเด็ก ป.4",
    "color_style": "น้ำเงินเข้ม ม่วง และสีดาว",
    "character": "นักสำรวจอวกาศ",
    "allow_content_changes": false
  }
}
```

## Output schema

ผลลัพธ์ต้องเป็น JSON object นี้เท่านั้น:

```json
{
  "design_version": "1.0",
  "theme_name": "string",
  "theme_description": "string",
  "palette": {
    "background": "#RRGGBB",
    "surface": "#RRGGBB",
    "text": "#RRGGBB",
    "primary": "#RRGGBB",
    "accent": "#RRGGBB",
    "success": "#RRGGBB",
    "danger": "#RRGGBB",
    "focus": "#RRGGBB"
  },
  "typography": {
    "font_family": "string",
    "heading_weight": "string",
    "body_line_height": "string",
    "notes": "string"
  },
  "character_direction": {
    "enabled": true,
    "description": "string",
    "fixed_character": true
  },
  "scene_direction": "string",
  "microcopy": {
    "game_title": "string",
    "start": "string",
    "pause": "string",
    "repeat": "string",
    "correct": "string",
    "incorrect": "string",
    "complete": "string"
  },
  "motion": {
    "default": "string",
    "reduced_motion": "string",
    "low_stimulation": "string"
  },
  "layout_notes": "string",
  "content_change_requested": false
}
```

ห้ามเพิ่ม key ที่เกี่ยวกับคำถามหรือเฉลยใน output และต้องบังคับ `content_change_requested: false` เมื่อ input ไม่ได้อนุญาตให้แก้เนื้อหา

## Deterministic fallback

หากไม่มี LLM หรือผลลัพธ์ไม่ผ่าน validation ให้ใช้:

```json
{
  "design_version": "1.0",
  "theme_name": "Accessible Learning",
  "theme_description": "รูปแบบเรียบง่าย เป็นมิตร และเน้นการอ่านคำถามชัดเจน",
  "palette": {
    "background": "#F7F9FC",
    "surface": "#FFFFFF",
    "text": "#172033",
    "primary": "#2457D6",
    "accent": "#6B4CC3",
    "success": "#176B3A",
    "danger": "#A12828",
    "focus": "#FFB000"
  },
  "typography": {"font_family":"system-ui, sans-serif","heading_weight":"700","body_line_height":"1.6","notes":"ใช้ฟอนต์อ่านง่ายและขนาดปรับได้"},
  "character_direction": {"enabled":false,"description":"ไม่มีตัวละครตกแต่ง","fixed_character":true},
  "scene_direction": "พื้นหลังเรียบ ลดสิ่งรบกวน",
  "microcopy": {"game_title":"เกมการเรียนรู้","start":"เริ่มเกม","pause":"พัก","repeat":"อ่านซ้ำ","correct":"ถูกต้อง","incorrect":"ลองอีกครั้ง","complete":"จบเกม"},
  "motion": {"default":"เปลี่ยนสถานะอย่างนุ่มนวล","reduced_motion":"ปิด animation","low_stimulation":"ลดสีและสิ่งเคลื่อนไหว"},
  "layout_notes":"เน้นคำถามและปุ่มตอบ ใช้ focus ที่มองเห็นได้",
  "content_change_requested":false
}
```

บันทึกเหตุผลที่ใช้ fallback ว่า `gpt_design_pass_unavailable`, `gpt_design_pass_invalid_json` หรือ `gpt_design_pass_content_boundary_violation` ตามกรณี
