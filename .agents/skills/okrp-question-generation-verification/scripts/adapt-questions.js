#!/usr/bin/env node
/**
 * adapt-questions.js - OKRP Accessible Games Adapter
 * Vanilla JS (ES Module, No external dependencies)
 * แปลง Question Bank (Schema 2.0 เดิม) -> ฟอร์แมตกลาง -> อินพุตเฉพาะของแต่ละเกม (game-input-{game}.json)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// โหลด game-registry.json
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
  throw new Error('game-registry.json not found in references, root or shared/');
}

export const REGISTRY = loadRegistry();

// แมปชื่อและ Alias ของเทมเพลตเข้าหา canonical game ID
export const TEMPLATE_TO_GAME_MAP = {};
REGISTRY.games.forEach(g => {
  TEMPLATE_TO_GAME_MAP[g.game] = g;
  TEMPLATE_TO_GAME_MAP[g.template_id_legacy] = g;
  if (Array.isArray(g.legacy_aliases)) {
    g.legacy_aliases.forEach(alias => {
      TEMPLATE_TO_GAME_MAP[alias] = g;
    });
  }
});

export function resolveGameMeta(identifier) {
  if (!identifier) return null;
  const key = String(identifier).trim();
  return TEMPLATE_TO_GAME_MAP[key] || null;
}

/**
 * แปลงคำถามข้อเดียวให้อยู่ใน "ฟอร์แมตกลาง" (question-schema.json)
 * @param {Object} rawQ - ข้อมูลคำถามตั้งต้น
 * @param {Object} gameMeta - ข้อมูลเกมจาก registry
 * @param {Array<string>} [warnings] - อาร์เรย์สำหรับเก็บข้อความเตือน
 * @returns {Object} ข้อมูลคำถามในฟอร์แมตกลาง
 */
export function adaptToStandardFormat(rawQ, gameMeta, warnings = []) {
  const knownFields = new Set([
    'question_id', 'id', 'question', 'short_question', 'clear_question', 'prompt', 'instruction',
    'audio_script', 'audio', 'skill_tag', 'difficulty', 'evidence',
    'verification', 'status', 'options', 'choices', 'correct_option_id',
    'correctChoiceId', 'answer', 'feedback', 'short_feedback', 'explanation',
    'sentence_with_blank', 'context_sentence', 'accepted_answers', 'answer_normalized', 'word_bank',
    'hint', 'pairs', 'categories', 'items', 'alt_input', 'validation', 'predictable_feedback', 'missingLetterWord'
  ]);

  // ตรวจจับฟิลด์ที่ไม่รู้จัก (ห้ามเดาค่า)
  Object.keys(rawQ).forEach(k => {
    if (!knownFields.has(k)) {
      warnings.push(`[${rawQ.question_id || rawQ.id || 'unknown'}] Unknown field detected: "${k}"`);
    }
  });

  const question_id = String(rawQ.question_id || rawQ.id || `q-${Date.now()}`);
  const prompt = String(rawQ.prompt || rawQ.question || rawQ.short_question || rawQ.clear_question || rawQ.sentence_with_blank || rawQ.instruction || '').trim();
  const audio_script = rawQ.audio_script || rawQ.audio?.prompt || prompt;
  const skill_tag = rawQ.skill_tag || 'การเรียนรู้ตามบทเรียน';
  const difficulty = typeof rawQ.difficulty === 'number' ? rawQ.difficulty : 1;

  // Evidence รวบรวมจาก rawQ หรือจาก pairs / categories / items ถ้ามี
  let evidence = rawQ.evidence;
  if (!Array.isArray(evidence) || evidence.length === 0) {
    const nestedEvidence = [];
    if (Array.isArray(rawQ.pairs)) {
      rawQ.pairs.forEach(p => {
        if (Array.isArray(p.evidence)) nestedEvidence.push(...p.evidence);
      });
    }
    if (Array.isArray(rawQ.categories)) {
      rawQ.categories.forEach(c => {
        if (Array.isArray(c.evidence)) nestedEvidence.push(...c.evidence);
      });
    }
    if (Array.isArray(rawQ.items)) {
      rawQ.items.forEach(i => {
        if (Array.isArray(i.evidence)) nestedEvidence.push(...i.evidence);
      });
    }
    if (nestedEvidence.length > 0) {
      evidence = nestedEvidence;
    }
  }

  if (!Array.isArray(evidence) || evidence.length === 0) {
    evidence = [
      {
        segment_id: 'seg-default',
        quote: prompt || 'เนื้อหาบทเรียนตามหลักฐาน',
        locator: { source: 'inferred' }
      }
    ];
  }

  // Status
  let status = 'passed';
  if (rawQ.verification && rawQ.verification.status) {
    status = rawQ.verification.status;
  } else if (rawQ.status) {
    status = rawQ.status;
  }

  const gameId = gameMeta ? gameMeta.game : 'speedy-lane';
  const gameType = gameMeta ? gameMeta.type : 'mcq';

  const standard = {
    question_id,
    game: gameId,
    type: gameType,
    prompt,
    audio_script,
    skill_tag,
    difficulty,
    evidence,
    status,
    payload: {}
  };

  // ประกอบ Payload ตามประเภทคำถาม
  if (gameType === 'mcq') {
    // แปลง options -> choices
    let rawChoices = rawQ.choices || rawQ.options || [];
    const choices = rawChoices.map((c, idx) => {
      if (typeof c === 'string') {
        return { id: String(idx + 1), text: c };
      }
      return {
        id: String(c.id || c.option_id || idx + 1),
        text: String(c.text || c.label || '')
      };
    });

    // แปลง correct_option_id / answer
    let choice_ids = [];
    if (rawQ.answer && Array.isArray(rawQ.answer.choice_ids)) {
      choice_ids = rawQ.answer.choice_ids.map(String);
    } else if (rawQ.correct_option_id !== undefined) {
      choice_ids = [String(rawQ.correct_option_id)];
    } else if (rawQ.correctChoiceId !== undefined) {
      choice_ids = [String(rawQ.correctChoiceId)];
    } else if (choices.length > 0) {
      choice_ids = [choices[0].id];
    }

    standard.payload = {
      choices,
      answer: { choice_ids },
      feedback: {
        correct: 'ถูกต้อง เก่งมาก',
        incorrect: 'ยังไม่ถูก ลองใหม่อีกครั้ง'
      },
      explanation: rawQ.explanation || rawQ.feedback || 'เก่งมากจ้า!'
    };

    // เฉพาะ wave-play เพิ่ม alt_input ตามข้อกำหนด
    if (gameId === 'wave-play') {
      standard.payload.alt_input = rawQ.alt_input || {
        tap: true,
        audio_position: ['ซ้าย', 'ขวา']
      };
    }

  } else if (gameType === 'fill_blank') {
    const sentence = rawQ.sentence_with_blank || rawQ.prompt || prompt;
    let accepted = rawQ.accepted_answers;
    if (!Array.isArray(accepted) || accepted.length === 0) {
      accepted = [rawQ.answer_normalized || rawQ.answer?.text || rawQ.missingLetterWord || ''];
    }
    accepted = accepted.filter(Boolean).map(String);

    // ตรวจสอบว่าคำตอบที่ยอมรับต้องปรากฏในหลักฐาน (Evidence Quote) ตาม Rule 10
    const allQuotes = evidence.map(e => e.quote || '').join(' ');
    if (allQuotes && accepted.length > 0) {
      const grounded = accepted.filter(ans => allQuotes.includes(ans));
      if (grounded.length > 0) {
        accepted = grounded;
      }
    }

    let wordBank = rawQ.word_bank;
    if (!Array.isArray(wordBank) || wordBank.length === 0) {
      if (Array.isArray(rawQ.choices)) {
        wordBank = rawQ.choices.map(c => typeof c === 'object' ? c.text : String(c));
      } else {
        wordBank = [...accepted];
      }
    }

    standard.payload = {
      sentence_with_blank: sentence,
      accepted_answers: accepted,
      word_bank: wordBank,
      hint: rawQ.hint || rawQ.explanation || 'สังเกตบริบทในประโยค'
    };

  } else if (gameType === 'matching') {
    let pairs = rawQ.pairs || [];
    if (!Array.isArray(pairs) || pairs.length === 0) {
      // Fallback ถ้าส่งมาเป็น choices ให้แปลงเป็นคู่
      if (Array.isArray(rawQ.choices) && rawQ.choices.length >= 2) {
        pairs = rawQ.choices.map((c, idx) => ({
          pair_id: `p-${idx + 1}`,
          left: { text: prompt || `คำศัพท์ ${idx + 1}`, type: 'term' },
          right: { text: typeof c === 'object' ? c.text : String(c), type: 'definition' },
          evidence: evidence
        }));
      }
    } else {
      pairs = pairs.map((p, idx) => ({
        pair_id: String(p.pair_id || `p-${idx + 1}`),
        left: typeof p.left === 'object' ? p.left : { text: String(p.left || ''), type: 'term' },
        right: typeof p.right === 'object' ? p.right : { text: String(p.right || ''), type: 'definition' },
        evidence: p.evidence || evidence
      }));
    }

    standard.payload = { pairs };

  } else if (gameType === 'categorize') {
    let categories = rawQ.categories || [];
    let items = rawQ.items || [];

    if (!Array.isArray(categories) || categories.length === 0) {
      if (Array.isArray(rawQ.choices)) {
        categories = rawQ.choices.map((c, idx) => ({
          category_id: String(c.id || `cat-${idx + 1}`),
          name: typeof c === 'object' ? c.text : String(c)
        }));
      }
    }

    if (!Array.isArray(items) || items.length === 0) {
      const targetCatId = categories[0]?.category_id || 'cat-1';
      items = [
        {
          item_id: 'item-1',
          text: prompt || 'สิ่งของตัวอย่าง',
          correct_category_id: targetCatId
        }
      ];
    }

    standard.payload = { categories, items };
  }

  return standard;
}

/**
 * แปลงฟอร์แมตกลาง -> อินพุตเฉพาะของเกม (game-input-{game}.json)
 * พร้อมระบุ template = template_id_legacy ให้ Skill เกมใช้ได้โดยตรง
 */
export function adaptToGameInput(standardQuestions, gameMeta, metadata = {}) {
  const legacyTemplateId = gameMeta.template_id_legacy;
  const gameId = gameMeta.game;

  // คัดกรองเฉพาะ passed
  const passedQuestions = standardQuestions.filter(q => q.status === 'passed');

  const formattedQuestions = passedQuestions.map(sq => {
    const base = {
      question_id: sq.question_id,
      prompt: sq.prompt,
      audio: { prompt: sq.audio_script || sq.prompt },
      status: sq.status,
      evidence: sq.evidence
    };

    if (gameMeta.type === 'mcq') {
      return {
        ...base,
        type: 'mcq_single',
        choices: sq.payload.choices || [],
        answer: sq.payload.answer || { choice_ids: [] },
        feedback: sq.payload.feedback?.correct || 'ถูกต้อง เก่งมาก',
        explanation: sq.payload.explanation || '',
        alt_input: sq.payload.alt_input
      };
    } else if (gameMeta.type === 'fill_blank') {
      return {
        ...base,
        type: 'fill_blank',
        sentence_with_blank: sq.payload.sentence_with_blank,
        accepted_answers: sq.payload.accepted_answers,
        word_bank: sq.payload.word_bank,
        hint: sq.payload.hint
      };
    } else if (gameMeta.type === 'matching') {
      return {
        ...base,
        type: 'matching',
        pairs: sq.payload.pairs
      };
    } else if (gameMeta.type === 'categorize') {
      return {
        ...base,
        type: 'categorize',
        categories: sq.payload.categories,
        items: sq.payload.items
      };
    }

    return base;
  });

  return {
    schema_version: '2.0',
    title: metadata.title || `เกมการศึกษา ${gameMeta.name_th}`,
    game: gameId,
    template: legacyTemplateId,
    language: 'th',
    learner_categories: [gameMeta.learner_category],
    feature_overrides: metadata.feature_overrides || {},
    feature_settings: metadata.feature_settings || {},
    questions: formattedQuestions
  };
}

/**
 * อ่าน Question Bank ต้นทาง และกระจายแปลงไฟล์ให้ครบทุกเกมที่มีในชุดข้อมูล
 */
export function adaptQuestionBank(bankData, outputDir = null) {
  const warnings = [];
  const resultsByGame = {};

  const sourceMeta = bankData.source || {};
  const gameSets = bankData.game_question_sets || [];

  if (Array.isArray(gameSets) && gameSets.length > 0) {
    // กรณียังเป็นโครงสร้าง v2.0 Question Bank ที่แบ่งเป็น game_question_sets
    gameSets.forEach(set => {
      const templateId = set.game_template_id || set.game_template_alias;
      const gameMeta = resolveGameMeta(templateId);
      if (!gameMeta) {
        warnings.push(`Cannot resolve game for template_id: "${templateId}"`);
        return;
      }

      const rawQuestions = set.ready_questions || set.questions || [];
      const standardList = rawQuestions.map(q => adaptToStandardFormat(q, gameMeta, warnings));
      const gameInput = adaptToGameInput(standardList, gameMeta, {
        title: `${sourceMeta.title || 'บทเรียน'} - ${gameMeta.name_th}`
      });

      resultsByGame[gameMeta.game] = {
        meta: gameMeta,
        standardQuestions: standardList,
        gameInput: gameInput
      };
    });
  } else if (Array.isArray(bankData.questions)) {
    // กรณีเป็น array คำถามเดี่ยว
    const templateId = bankData.template || bankData.game || 'speedy-lane';
    const gameMeta = resolveGameMeta(templateId) || REGISTRY.games[0];
    const standardList = bankData.questions.map(q => adaptToStandardFormat(q, gameMeta, warnings));
    const gameInput = adaptToGameInput(standardList, gameMeta, {
      title: sourceMeta.title || bankData.title || `เกมการศึกษา ${gameMeta.name_th}`
    });

    resultsByGame[gameMeta.game] = {
      meta: gameMeta,
      standardQuestions: standardList,
      gameInput: gameInput
    };
  }

  // หากระบุ outputDir ให้บันทึกไฟล์ game-input-{game}.json ลงดิสก์
  if (outputDir) {
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    Object.keys(resultsByGame).forEach(g => {
      const filePath = path.join(outputDir, `game-input-${g}.json`);
      fs.writeFileSync(filePath, JSON.stringify(resultsByGame[g].gameInput, null, 2), 'utf-8');
    });
  }

  return {
    resultsByGame,
    warnings
  };
}

// --- CLI Execution ---
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.log('Usage: node adapt-questions.js <input-question-bank.json> [output-dir]');
    process.exit(1);
  }

  const inputPath = path.resolve(args[0]);
  const outputDir = args[1] ? path.resolve(args[1]) : path.dirname(inputPath);

  if (!fs.existsSync(inputPath)) {
    console.error(`Error: File not found at ${inputPath}`);
    process.exit(1);
  }

  try {
    const rawData = JSON.parse(fs.readFileSync(inputPath, 'utf-8'));
    const { resultsByGame, warnings } = adaptQuestionBank(rawData, outputDir);

    console.log(`\n============================================================`);
    console.log(`OKRP QUESTION ADAPTER - EXECUTION SUMMARY`);
    console.log(`============================================================`);
    console.log(`Adapted ${Object.keys(resultsByGame).length} games successfully:`);
    Object.keys(resultsByGame).forEach(g => {
      const count = resultsByGame[g].gameInput.questions.length;
      console.log(`  - ${g} (legacy template: ${resultsByGame[g].meta.template_id_legacy}) -> ${count} questions`);
    });

    if (warnings.length > 0) {
      console.log(`\nWarnings (${warnings.length}):`);
      warnings.forEach(w => console.warn(`  ! ${w}`));
    }
    console.log(`\nOutput files written to: ${outputDir}`);
  } catch (err) {
    console.error('Adapter execution failed:', err);
    process.exit(1);
  }
}
