import { 
  analyzeContentTheme, 
  resolveAccessibilityUISpec, 
  applyThemeGuardrails,
  ContentThemeSpec,
  AccessibilityUISpec
} from '../../shared/themeAdapter.ts';

/**
 * Skill 3 (Bridge): แปลง QuestionBank → ExtractedLesson
 * สถาปัตยกรรม 3 ชั้น: Template Mechanics + Central UI Design System + Content Theme
 * รองรับทั้ง QuestionBank v1.0 และ v2.0 (OKRP Multi-game sets & Recommendations)
 */

export interface GameRecommendation {
  templateId: string;
  name: string;
  reason: string;
  status?: 'ready' | 'partial' | 'unsupported';
  questionCount?: number;
}

export function mapSkillTemplateToFrontendId(skillId: string): string {
  switch (skillId) {
    case 'vision_audio_mole': return 'whack_a_mole';
    case 'fill_blank_reading_writing': return 'fill_in_blank';
    case 'memory_card_matching': return 'card_matching';
    case 'categorize_intellectual': return 'categorize';
    case 'finish_line_body': return 'race_finish';
    case 'subway_correct_lane_adhd': return 'subway_runner';
    case 'fishing_correct_answer_autism': return 'fishing';
    default: return skillId;
  }
}

export function mapFrontendToSkillTemplateId(frontendId: string): string {
  switch (frontendId) {
    case 'whack_a_mole': return 'vision_audio_mole';
    case 'fill_in_blank': return 'fill_blank_reading_writing';
    case 'card_matching': return 'memory_card_matching';
    case 'categorize': return 'categorize_intellectual';
    case 'race_finish': return 'finish_line_body';
    case 'subway_runner': return 'subway_correct_lane_adhd';
    case 'fishing': return 'fishing_correct_answer_autism';
    default: return frontendId;
  }
}

const TEMPLATE_NAMES: Record<string, string> = {
  subway_runner: 'เกมวิ่งไปทางที่ถูกต้อง subway surfer',
  fishing: 'เกมตกปลา',
  whack_a_mole: 'Wave & Play: AR World',
  categorize: 'เกมจัดหมวดหมู่สิ่งของ',
  race_finish: 'เกมตอบคำถามเข้าเส้นชัย',
  card_matching: 'เกมจับคู่แผ่นป้าย',
  fill_in_blank: 'เกมเติมคำในช่องว่าง'
};

function normalizeQuestionItem(q: any, index: number): any {
  // Support both v1.0 { prompt, choices, answer } and v2.0 { question / sentence_with_blank / pairs / categories }
  const title = q.prompt || q.question || q.short_question || q.clear_question || q.sentence_with_blank || `คำถามข้อที่ ${index + 1}`;
  
  let choices = q.choices || q.options || [];
  if (choices.length === 0 && q.pairs) {
    // For pairs, create choices from definitions
    choices = q.pairs.map((p: any, i: number) => ({
      id: p.pair_id || `pair-${i}`,
      text: `${p.left?.text || ''} - ${p.right?.text || ''}`
    }));
  }

  let correctId = q.answer?.choice_ids?.[0] || q.correct_option_id;
  let answerText = q.answer?.text || (choices.find((c: any) => c.id === correctId)?.text) || '';

  const item: any = {
    id: q.question_id || `item-${index}`,
    title,
    description: answerText,
    category: 'fact',
    mediaType: 'none',
    mediaPlaceholder: ['📖', '🔬', '🌍', '💡', '⚡', '🎯', '🌟'][index % 7],
    choices: choices.map((c: any, ci: number) => ({
      id: c.id || c.option_id || `opt-${ci}`,
      text: c.text || ''
    })),
    correctChoiceId: correctId
  };

  if (q.sentence_with_blank || q.accepted_answers) {
    item.category = 'vocab';
    item.missingLetterWord = q.accepted_answers?.[0] || answerText;
    item.mediaPlaceholder = '✏️';
  } else if (q.pairs) {
    item.pairs = q.pairs;
    item.matchingPairId = `pair-${index}`;
    item.mediaPlaceholder = '🔗';
  } else if (q.categories) {
    item.categories = q.categories;
    item.category = 'situation';
    item.mediaPlaceholder = '🗂️';
  }

  return item;
}

export function runSkill3Bridge(
  questionBank: any,
  canonicalSource: any,
  preferredTemplateId?: string,
  targetDisability?: string
): any {
  const isV2 = Array.isArray(questionBank.game_question_sets);
  let allQuestions: any[] = [];
  const recommendedTemplates: GameRecommendation[] = [];
  const gameQuestionSets: any[] = [];

  if (isV2) {
    for (const set of questionBank.game_question_sets) {
      const frontId = mapSkillTemplateToFrontendId(set.game_template_id);
      const readyList = set.ready_questions || [];

      gameQuestionSets.push({
        gameTemplateId: frontId,
        gameName: set.game_name || TEMPLATE_NAMES[frontId] || frontId,
        status: set.status || (readyList.length > 0 ? 'ready' : 'unsupported'),
        questionCount: readyList.length
      });

      // Gather candidate questions
      if (preferredTemplateId && frontId === preferredTemplateId && readyList.length > 0) {
        allQuestions = readyList;
      }
    }

    // Process recommended templates from content_assessment
    const recs = questionBank.content_assessment?.recommended_templates || [];
    if (Array.isArray(recs)) {
      for (const rec of recs) {
        const tId = typeof rec === 'string' ? rec : (rec.template_id || rec.game_template_id);
        const frontId = mapSkillTemplateToFrontendId(tId);
        const reason = typeof rec === 'string' ? 'เนื้อหาสอดคล้องกับรูปแบบเกมนี้' : (rec.reason || rec.explanation || 'เหมาะสำหรับเนื้อหานี้');
        const matchSet = gameQuestionSets.find(s => s.gameTemplateId === frontId);

        recommendedTemplates.push({
          templateId: frontId,
          name: TEMPLATE_NAMES[frontId] || matchSet?.gameName || frontId,
          reason,
          status: matchSet?.status || 'ready',
          questionCount: matchSet?.questionCount || 0
        });
      }
    }

    // If preferred template wasn't matched or empty, pick the first ready set
    if (allQuestions.length === 0) {
      const firstReady = questionBank.game_question_sets.find((s: any) => (s.ready_questions || []).length > 0);
      if (firstReady) {
        allQuestions = firstReady.ready_questions;
      }
    }
  }

  // Fallback to v1 format questions
  if (allQuestions.length === 0) {
    allQuestions = (questionBank.questions || []).filter(
      (q: any) => !q.verification || q.verification.status === 'passed' || q.status === 'passed'
    );
  }

  // If recommendations are empty, auto-generate sensible recommendations
  if (recommendedTemplates.length === 0) {
    const analysis = canonicalSource?.analysis || {};
    const hasPairs = (analysis.keywords || []).length >= 4;
    const hasFacts = (analysis.facts || []).length >= 5;

    if (hasFacts) {
      recommendedTemplates.push({
        templateId: 'race_finish',
        name: TEMPLATE_NAMES.race_finish,
        reason: 'เนื้อหามีข้อเท็จจริงหลากหลาย เหมาะกับการตอบคำถามแข่งความเร็ว (ปุ่มใหญ่ รองรับทุกอุปกรณ์)',
        status: 'ready',
        questionCount: allQuestions.length
      });
    }
    if (hasPairs) {
      recommendedTemplates.push({
        templateId: 'card_matching',
        name: TEMPLATE_NAMES.card_matching,
        reason: 'พบคำศัพท์และความหมายที่สัมพันธ์กันชัดเจน เหมาะกับเกมเปิดแผ่นป้ายจับคู่',
        status: 'ready',
        questionCount: Math.min(8, (analysis.keywords || []).length)
      });
    }
    recommendedTemplates.push({
      templateId: 'whack_a_mole',
      name: TEMPLATE_NAMES.whack_a_mole,
      reason: 'คำถามสั้นกระชับ สามารถฟังเสียงแล้วตอบได้อย่างรวดเร็วและเพลิดเพลิน',
      status: 'ready',
      questionCount: allQuestions.length
    });
  }

  const items = allQuestions.map((q, i) => normalizeQuestionItem(q, i));
  const sourceType = canonicalSource?.source?.source_type === 'video' ? 'video' : 'pdf';

  // 3-Layer Architecture: Content Theme Analyzer + Accessibility UI Spec
  const topicTitle = canonicalSource?.analysis?.topic_title || questionBank?.source?.title || 'บทเรียนการศึกษา';
  const shortSummary = canonicalSource?.analysis?.short_summary || '';
  const keywords = canonicalSource?.analysis?.keywords || [];

  const contentTheme = analyzeContentTheme({
    title: topicTitle,
    summary: shortSummary,
    keywords
  });

  const rawLearnerTypes = targetDisability
    ? [targetDisability]
    : (questionBank?.metadata?.target_disabilities || questionBank?.learner_types || ['intellectual']);

  const uiSpec = resolveAccessibilityUISpec(rawLearnerTypes);
  const guardedTheme = applyThemeGuardrails(contentTheme, uiSpec);

  return {
    id: `lesson-${Date.now()}`,
    title: topicTitle,
    objective: shortSummary || `เรียนรู้เกี่ยวกับ ${topicTitle}`,
    sourceUrl: canonicalSource?.source?.source_url || '',
    sourceType,
    items,
    theme: guardedTheme,
    uiSpec,
    recommendation: {
      contentLength: questionBank.content_assessment?.content_length || 'medium',
      recommendedTemplates,
      gameQuestionSets
    }
  };
}
