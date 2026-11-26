#!/usr/bin/env node
/**
 * validate-questions.js - OKRP Accessible Games Validator
 * Vanilla JS (ES Module, No external dependencies)
 * ตรวจสอบความถูกต้องของชุดคำถามตาม 12 กติกาคุณภาพ
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function loadRegistry() {
  const candidates = [
    path.resolve(__dirname, 'game-registry.json'),
    path.resolve(__dirname, '..', 'references', 'game-registry.json'),
    path.resolve(__dirname, 'shared', 'game-registry.json'),
    path.resolve(__dirname, '..', '..', '..', 'shared', 'game-registry.json'),
    path.resolve(process.cwd(), 'shared', 'game-registry.json'),
    path.resolve(process.cwd(), 'game-registry.json')
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      return JSON.parse(fs.readFileSync(p, 'utf-8'));
    }
  }
  throw new Error('game-registry.json not found');
}

export const REGISTRY = loadRegistry();
export const GAME_MAP = {};
REGISTRY.games.forEach(g => {
  GAME_MAP[g.game] = g;
  GAME_MAP[g.template_id_legacy] = g;
  if (Array.isArray(g.legacy_aliases)) {
    g.legacy_aliases.forEach(a => { GAME_MAP[a] = g; });
  }
});

// ตัดคำภาษาไทยและอังกฤษอย่างถูกต้องโดยไม่พึ่งไลบรารีภายนอก
export function countWords(str) {
  if (!str || typeof str !== 'string') return 0;
  const trimmed = str.trim();
  if (!trimmed) return 0;

  // หากเป็นภาษาอังกฤษ/มีช่องว่างคั่นชัดเจน
  const spaceTokens = trimmed.split(/\s+/).filter(Boolean);
  if (spaceTokens.length > 1 && !/[\u0E00-\u0E7F]/.test(trimmed)) {
    return spaceTokens.length;
  }

  // ใช้ Intl.Segmenter สำหรับตัดคำภาษาไทย (มาตรฐานใน Node.js 16+ และ Modern Browser)
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    try {
      const segmenter = new Intl.Segmenter('th', { granularity: 'word' });
      const segments = Array.from(segmenter.segment(trimmed));
      const words = segments.filter(s => s.isWordLike && s.segment.trim().length > 0);
      if (words.length > 0) return words.length;
    } catch (e) {
      // fallback ด้านล่าง
    }
  }

  if (spaceTokens.length > 1) {
    return spaceTokens.length;
  }

  // หากไม่มี Intl.Segmenter ให้ประมาณคำภาษาไทย (~4-5 ตัวอักษรต่อคำ)
  const isThai = /[\u0E00-\u0E7F]/.test(trimmed);
  if (isThai) {
    return Math.max(1, Math.round(trimmed.length / 5));
  }
  return 1;
}

export const FORBIDDEN_WORDS = ['ทุกข้อถูก', 'ไม่มีข้อใดถูก', 'เสมอ', 'ที่สุด'];

/**
 * ตรวจสอบความถูกต้องของคำถามตาม 12 กติกา
 * @param {Array<Object>|Object} data - คำถามหรือชุดข้อมูลเกม
 * @param {Object} [options]
 * @returns {{ valid: boolean, errors: string[], warnings: string[], summary: Object }}
 */
export function validateQuestions(data, options = {}) {
  const errors = [];
  const warnings = [];

  let questions = [];
  let targetGame = options.game || null;

  if (Array.isArray(data)) {
    questions = data;
  } else if (data && Array.isArray(data.questions)) {
    questions = data.questions;
    targetGame = targetGame || data.game || data.template;
  } else if (data && Array.isArray(data.game_question_sets)) {
    // โครงสร้าง Question Bank รวมทุกเกม
    let allValid = true;
    const allErrors = [];
    const allWarnings = [];

    data.game_question_sets.forEach(set => {
      const gId = set.game_template_id || set.game_template_alias;
      const res = validateQuestions(set.ready_questions || set.questions || [], { game: gId });
      if (!res.valid) allValid = false;
      allErrors.push(...res.errors);
      allWarnings.push(...res.warnings);
    });

    return {
      valid: allValid,
      errors: allErrors,
      warnings: allWarnings,
      summary: { total_sets: data.game_question_sets.length, passed: allValid }
    };
  } else if (data && data.question_id) {
    questions = [data];
  }

  const gameMeta = targetGame ? GAME_MAP[targetGame] : null;
  const seenQuestionIds = new Set();
  const consecutiveChoiceIndices = [];
  const derivedCountMap = {};
  const subtopicCountMap = {};

  questions.forEach((q, idx) => {
    const qid = q.question_id || q.id || `q-index-${idx}`;

    // กติกาข้อ 4: ไม่มี question_id ซ้ำ
    if (seenQuestionIds.has(qid)) {
      errors.push(`[${qid}] Rule 4: Duplicate question_id detected`);
    }
    seenQuestionIds.add(qid);

    // กติกาจำนวนขั้นต่ำ (ล็อก): ตรวจสอบ derived_from
    if (q.derived_from) {
      if (q.derived_from === qid) {
        errors.push(`[${qid}] Rule Derived: Question cannot derive from itself ("${q.derived_from}")`);
      }
      derivedCountMap[q.derived_from] = (derivedCountMap[q.derived_from] || 0) + 1;
      if (derivedCountMap[q.derived_from] > 1) {
        errors.push(`[${qid}] Rule Derived: Question derives from "${q.derived_from}", which already has ${derivedCountMap[q.derived_from]} derived questions (max 1 derived question per concept)`);
      }
    }

    const subtopic = q.skill_tag || q.topic || 'general';
    if (!q.derived_from) {
      subtopicCountMap[subtopic] = (subtopicCountMap[subtopic] || 0) + 1;
    }

    // กติกาข้อ 1: ทุกข้อมี evidence อย่างน้อย 1 รายการ ที่มี segment_id + quote + locator
    const evidence = q.evidence;
    if (!Array.isArray(evidence) || evidence.length === 0) {
      errors.push(`[${qid}] Rule 1: Missing evidence array or evidence is empty`);
    } else {
      evidence.forEach((ev, evIdx) => {
        if (!ev.segment_id || !String(ev.segment_id).trim()) {
          errors.push(`[${qid}] Rule 1: Evidence item #${evIdx + 1} is missing segment_id`);
        }
        if (!ev.quote || !String(ev.quote).trim()) {
          errors.push(`[${qid}] Rule 1: Evidence item #${evIdx + 1} is missing quote`);
        }
        if (!ev.locator || typeof ev.locator !== 'object') {
          errors.push(`[${qid}] Rule 1: Evidence item #${evIdx + 1} is missing locator object`);
        }
      });
    }

    const quotesText = (evidence || []).map(e => e.quote || '').join(' ');

    // กติกาข้อ 2: ส่งต่อเกมเฉพาะ status = "passed" หรือรายงาน "partial" / "unsupported"
    const status = q.status || q.verification?.status;
    if (status !== 'passed' && status !== 'partial') {
      errors.push(`[${qid}] Rule 2: Question status must be "passed" or "partial" to be sent to game, got "${status}"`);
    }

    const promptText = q.prompt || q.question || '';

    // กติกาข้อ 5: prompt ไม่เกิน 15 คำ
    const promptWords = countWords(promptText);
    if (promptWords > 15) {
      errors.push(`[${qid}] Rule 5: Prompt word count exceeds 15 words (counted ~${promptWords} words): "${promptText.slice(0, 40)}..."`);
    }

    // กติกาข้อ 6: ห้ามมี "ทุกข้อถูก", "ไม่มีข้อใดถูก", "เสมอ", "ที่สุด" ถ้า evidence ไม่ยืนยัน
    FORBIDDEN_WORDS.forEach(word => {
      if (promptText.includes(word) && !quotesText.includes(word)) {
        errors.push(`[${qid}] Rule 6: Forbidden absolute phrase "${word}" in prompt without evidence confirmation`);
      }
    });

    // ตรวจสอบตาม Type ของเกมหรือคำถาม
    const qType = q.type || (gameMeta ? gameMeta.type : 'mcq');
    const payload = q.payload || q;

    if (qType === 'mcq' || qType === 'mcq_single') {
      const choices = payload.choices || q.options || [];
      const answer = payload.answer || {};
      const choiceIds = answer.choice_ids || (q.correct_option_id !== undefined ? [q.correct_option_id] : []);

      // กติกาข้อ 3: มีคำตอบถูกเดียว
      if (!Array.isArray(choiceIds) || choiceIds.length !== 1) {
        errors.push(`[${qid}] Rule 3: MCQ must have exactly 1 correct answer in choice_ids, found ${choiceIds.length}`);
      }

      // ตรวจสอบ choices
      const seenChoiceIds = new Set();
      let correctIndex = -1;

      choices.forEach((c, cIdx) => {
        const cid = String(c.id || c.option_id || '');
        const cText = c.text || '';

        // กติกาข้อ 4: ไม่มี choice id ซ้ำ
        if (seenChoiceIds.has(cid)) {
          errors.push(`[${qid}] Rule 4: Duplicate choice id "${cid}" in question`);
        }
        seenChoiceIds.add(cid);

        // กติกาข้อ 5: ตัวเลือกไม่เกิน 4 คำ
        const choiceWords = countWords(cText);
        if (choiceWords > 4) {
          errors.push(`[${qid}] Rule 5: Choice "${cText}" exceeds 4 words (counted ~${choiceWords} words)`);
        }

        // กติกาข้อ 6: ห้ามคำเด็ดขาดในตัวเลือก
        FORBIDDEN_WORDS.forEach(word => {
          if (cText.includes(word) && !quotesText.includes(word)) {
            errors.push(`[${qid}] Rule 6: Forbidden absolute phrase "${word}" in choice "${cText}" without evidence confirmation`);
          }
        });

        if (choiceIds.includes(cid)) {
          correctIndex = cIdx;
        }
      });

      // กติกาข้อ 3: answer.choice_ids อ้าง id ที่มีจริง
      if (choiceIds.length === 1 && !seenChoiceIds.has(String(choiceIds[0]))) {
        errors.push(`[${qid}] Rule 3: answer choice_id "${choiceIds[0]}" does not exist in choices`);
      }

      // กติกาข้อ 3: จำนวนตัวเลือกตรง registry
      if (gameMeta && gameMeta.constraints && gameMeta.constraints.choices_count) {
        const { min, max } = gameMeta.constraints.choices_count;
        if (choices.length < min || choices.length > max) {
          errors.push(`[${qid}] Rule 3: Choice count ${choices.length} out of allowed range [${min}, ${max}] for game "${gameMeta.game}"`);
        }
      }

      // กติกาข้อ 7: ตำแหน่งเฉลยกระจาย ห้ามซ้ำตำแหน่งเดิมเกิน 2 ข้อติดกัน (Warning)
      consecutiveChoiceIndices.push(correctIndex);

      // กติกาข้อ 11: wave-play ต้องมี alt_input
      if (gameMeta && gameMeta.game === 'wave-play') {
        const altInput = payload.alt_input || q.alt_input;
        if (!altInput || !altInput.tap || !Array.isArray(altInput.audio_position)) {
          errors.push(`[${qid}] Rule 11: wave-play must include valid alt_input with tap and audio_position`);
        }
      }

    } else if (qType === 'fill_blank') {
      const sentence = payload.sentence_with_blank || q.sentence_with_blank || '';
      const acceptedAnswers = payload.accepted_answers || q.accepted_answers || [];

      if (!sentence.includes('___') && !sentence.includes('________')) {
        warnings.push(`[${qid}] Fill blank sentence should contain blank indicator "___"`);
      }

      if (!Array.isArray(acceptedAnswers) || acceptedAnswers.length === 0) {
        errors.push(`[${qid}] Rule 10: fill_blank missing accepted_answers array`);
      } else {
        // กติกาข้อ 10: accepted_answers ต้องปรากฏใน evidence.quote
        acceptedAnswers.forEach(ans => {
          if (ans && !quotesText.includes(ans)) {
            errors.push(`[${qid}] Rule 10: accepted_answer "${ans}" does not appear in evidence quote`);
          }
        });
      }

    } else if (qType === 'matching') {
      const pairs = payload.pairs || q.pairs || [];
      if (!Array.isArray(pairs) || pairs.length === 0) {
        errors.push(`[${qid}] Rule 8: matching missing pairs array`);
      } else {
        const seenLeft = new Set();
        const seenRight = new Set();
        const seenPairIds = new Set();

        pairs.forEach((p, pIdx) => {
          const pid = p.pair_id || `pair-${pIdx}`;
          if (seenPairIds.has(pid)) {
            errors.push(`[${qid}] Rule 4: Duplicate pair_id "${pid}" in matching`);
          }
          seenPairIds.add(pid);

          const leftText = typeof p.left === 'object' ? p.left.text : String(p.left || '');
          const rightText = typeof p.right === 'object' ? p.right.text : String(p.right || '');

          // กติกาข้อ 8: left/right ไม่ซ้ำกัน และแต่ละคู่จับได้ทางเดียว
          if (seenLeft.has(leftText)) {
            errors.push(`[${qid}] Rule 8: Duplicate left item in matching: "${leftText}"`);
          }
          seenLeft.add(leftText);

          if (seenRight.has(rightText)) {
            errors.push(`[${qid}] Rule 8: Duplicate right item in matching: "${rightText}"`);
          }
          seenRight.add(rightText);
        });

        // กติกาข้อ 12: memory-pair ห้ามใช้เสียงเป็นข้อมูลหลัก
        if (gameMeta && gameMeta.game === 'memory-pair') {
          if (q.audio && q.audio.required_for_answer) {
            errors.push(`[${qid}] Rule 12: memory-pair must be visual-first and not rely on audio as primary info`);
          }
        }
      }

    } else if (qType === 'categorize') {
      const categories = payload.categories || q.categories || [];
      const items = payload.items || q.items || [];

      if (!Array.isArray(categories) || categories.length < 2) {
        errors.push(`[${qid}] Rule 9: categorize must have at least 2 categories`);
      }

      const validCatIds = new Set(categories.map(c => String(c.category_id || c.id || '')));
      const seenItemIds = new Set();

      items.forEach((it, itIdx) => {
        const itemId = String(it.item_id || it.id || `item-${itIdx}`);
        if (seenItemIds.has(itemId)) {
          errors.push(`[${qid}] Rule 4: Duplicate item_id "${itemId}" in categorize`);
        }
        seenItemIds.add(itemId);

        // กติกาข้อ 9: ทุก item มี correct_category_id เดียวที่มีอยู่จริง
        const catId = String(it.correct_category_id || it.targetCabinet || '');
        if (!validCatIds.has(catId)) {
          errors.push(`[${qid}] Rule 9: item "${it.text || itemId}" references invalid category "${catId}"`);
        }
      });
    }
  });

  // กติกาข้อ 7: ตรวจสอบความถี่เฉลยซ้ำตำแหน่งเดิมเกิน 2 ข้อติดกัน (3 ข้อขึ้นไป)
  let repeatCount = 1;
  for (let i = 1; i < consecutiveChoiceIndices.length; i++) {
    if (consecutiveChoiceIndices[i] >= 0 && consecutiveChoiceIndices[i] === consecutiveChoiceIndices[i - 1]) {
      repeatCount++;
      if (repeatCount > 2) {
        warnings.push(`Rule 7: Correct choice position index ${consecutiveChoiceIndices[i]} repeated ${repeatCount} times consecutively at questions ${i - 1}..${i + 1}`);
      }
    } else {
      repeatCount = 1;
    }
  }

  // ตรวจสอบการกระจายหัวข้อย่อย: กระจายให้ครอบคลุม ไม่เกิน 2 ข้อต่อหนึ่งหัวข้อย่อย
  for (const [subtopic, count] of Object.entries(subtopicCountMap)) {
    if (subtopic && subtopic !== 'general' && count > 2) {
      warnings.push(`Rule Subtopic Distribution: Subtopic "${subtopic}" has ${count} questions (maximum recommended is 2 per subtopic to ensure coverage)`);
    }
  }

  // ตรวจสอบจำนวนขั้นต่ำ (ล็อก): ต้องสร้างอย่างน้อย 5 ข้อ/คู่/รายการต่อเกม
  const minRequired = Math.max(5, (gameMeta?.constraints?.items_count?.min || 5));
  let effectiveCount = questions.length;

  if (gameMeta && gameMeta.type === 'categorize') {
    let totalItems = 0;
    questions.forEach(q => {
      const items = q.payload?.items || q.items || [];
      totalItems += items.length;
    });
    if (totalItems > 0) effectiveCount = totalItems;
  } else if (gameMeta && gameMeta.type === 'matching') {
    let totalPairs = 0;
    questions.forEach(q => {
      const pairs = q.payload?.pairs || q.pairs || [];
      totalPairs += pairs.length;
    });
    if (totalPairs > 0) effectiveCount = totalPairs;
  }

  const datasetStatus = (data && typeof data === 'object' && !Array.isArray(data)) ? (data.status || data.metadata?.status) : null;
  const isReportedPartialOrUnsupported = datasetStatus === 'partial' || datasetStatus === 'unsupported' || (questions.length > 0 && questions.every(q => q.status === 'partial' || q.status === 'unsupported'));

  if (effectiveCount < minRequired) {
    if (isReportedPartialOrUnsupported) {
      warnings.push(`Rule Minimum Locked (Reported): Count (${effectiveCount}) is below locked minimum (${minRequired}) for "${gameMeta ? gameMeta.game : 'game'}", reported with status "${datasetStatus || 'partial'}" (Reason: ${data?.reason || data?.status_reason || 'insufficient concepts'})`);
    } else {
      errors.push(`Rule Minimum Locked: Actual count (${effectiveCount}) is below locked minimum (${minRequired}) for "${gameMeta ? gameMeta.game : 'game'}". Must have at least 5 items/pairs/questions. If distinct concepts < 5, apply multi-perspective derivation ("derived_from") or report status = "partial" / "unsupported"`);
    }
  } else if (gameMeta && gameMeta.constraints && gameMeta.constraints.items_count && effectiveCount > gameMeta.constraints.items_count.max) {
    warnings.push(`Question/item count (${effectiveCount}) exceeds maximum (${gameMeta.constraints.items_count.max}) for "${gameMeta.game}"`);
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    summary: {
      questions_count: questions.length,
      errors_count: errors.length,
      warnings_count: warnings.length,
      game: targetGame || 'generic'
    }
  };
}

// --- CLI Execution ---
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.log('Usage: node validate-questions.js <input-questions.json> [game-id]');
    process.exit(1);
  }

  const filePath = path.resolve(args[0]);
  const gameArg = args[1] || null;

  if (!fs.existsSync(filePath)) {
    console.error(`Error: File not found at ${filePath}`);
    process.exit(1);
  }

  try {
    const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    const result = validateQuestions(data, { game: gameArg });

    console.log('\n============================================================');
    console.log(`OKRP QUESTION VALIDATOR REPORT: ${path.basename(filePath)}`);
    console.log('============================================================');

    if (result.valid) {
      console.log(`✅ PASS: All 12 Quality Rules passed (${result.summary.questions_count} questions evaluated)`);
    } else {
      console.log(`❌ FAIL: Found ${result.errors.length} errors:`);
      result.errors.forEach(err => console.error(`  - ${err}`));
    }

    if (result.warnings.length > 0) {
      console.log(`\n⚠️  WARNINGS (${result.warnings.length}):`);
      result.warnings.forEach(w => console.warn(`  ! ${w}`));
    }

    console.log('============================================================\n');
    process.exit(result.valid ? 0 : 1);
  } catch (err) {
    console.error('Validator execution error:', err);
    process.exit(1);
  }
}
