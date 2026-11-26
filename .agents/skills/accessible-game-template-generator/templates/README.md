# Accessible Game Templates Directory

โฟลเดอร์นี้รวบรวมไฟล์ Standalone HTML Templates สำหรับเกมการศึกษาทั้ง 7 รูปแบบ (รวมเกมพิเศษเพิ่มเติม) สำหรับใช้ใน Skill ③ (`accessible-game-template-generator`) และระบบสร้างเกม

---

## สารบัญเทมเพลตเกม (Template Catalog)

| ไฟล์ Template | Canonical ID | Alias เดิมของ ② | Frontend ID | กลุ่มผู้เรียนหลัก | รายละเอียดการเล่น |
|---|---|---|---|---|---|
| `mole-audio-2choice.html` | `mole-audio-2choice` | `vision_audio_mole` | `whack_a_mole` | `visual` (การมองเห็น) | ตีตุ่นด้วยเสียงสามมิติ 2 ตัวเลือก กดซ้าย/ขวา มีเสียงนำทาง |
| `fill-blank.html` | `fill-blank` | `fill_blank_reading_writing` | `fill_in_blank` | `ld` (การอ่านเขียน/LD) | เติมคำในช่องว่าง ตรวจตาม accepted_answers |
| `memory-card-matching.html` | `memory-card-matching` | `memory_card_matching` | `card_matching` | `hearing` (การได้ยิน) | เปิดแผ่นป้ายจับคู่ภาพ/คำศัพท์ เน้นสายตา ไม่พึ่งเสียง |
| `categorize.html` | `categorize` | `categorize_intellectual` | `categorize` | `intellectual` (สติปัญญา) | จัดของลงตู้/จำแนกหมวดหมู่ Drag & Drop หรือเลือกหมวด |
| `finish-line-race.html` | `finish-line-race` | `finish_line_body` | `race_finish` | `physical` (ร่างกาย) | แข่งตอบคำถามเข้าเส้นชัย ปุ่มใหญ่พิเศษ ลู่วิ่ง 5-10 ข้อ |
| `subway-correct-lane.html` | `subway-correct-lane` | `subway_correct_lane_adhd` | `subway_runner` | `behavioral` (สมาธิสั้น/ADHD) | วิ่ง 3 ลู่เลือกคำตอบบน Canvas ตอบเร็ว รอบสั้น |
| `fishing-correct-answer.html` | `fishing-correct-answer` | `fishing_correct_answer_autism` | `fishing` | `autism` (ออทิสติก) | ตกปลาเลือกคำตอบ Layout คงที่ คาดเดาได้ ลดสิ่งเร้า |

### เกมเพิ่มเติม (Bonus Templates)
| ไฟล์ Template | ชื่อเกม | จุดเด่น |
|---|---|---|
| `answer-meteor.html` | ยานยิงอุกกาบาตคำตอบ (Answer Meteor Shooter) | บังคับยานเล็งยิงอุกกาบาตคำตอบที่ถูกต้อง |
| `life-skills-matching.html` | ใครใช้อะไร (Life Skills Matching) | ฝึกทักษะชีวิตประจำวันและการจับคู่สิ่งของกับอาชีพ/สถานการณ์ |

---

## การนำไปใช้งาน (Usage in Server)
เซิร์ฟเวอร์สามารถโหลดไฟล์ HTML เหล่านี้จาก path:
```text
.agents/skills/accessible-game-template-generator/templates/<template-name>.html
```
แล้วทำการแทนที่หรือฉีดข้อมูลคำถาม `window.GAME_DATA` ก่อนส่งออกให้ผู้เรียนเล่นใน iframe หรือ Browser ได้ทันที

