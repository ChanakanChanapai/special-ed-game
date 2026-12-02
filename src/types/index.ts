export type DisabilityCategoryId =
  | 'visual'
  | 'hearing'
  | 'physical'
  | 'behavioral'
  | 'intellectual'
  | 'autism'
  | 'ld';

export interface DisabilityCategory {
  id: DisabilityCategoryId;
  name: string;
  shortDesc: string;
  iconName: string;
}

export type MediaFeatureKey =
  | 'image'
  | 'speech'
  | 'voiceCommand'
  | 'text'
  | 'bgm'
  | 'animation'
  | 'sfx';

export type MediaFeaturesConfig = Record<MediaFeatureKey, boolean>;

export interface LearnerSubTrait {
  id: string;
  label: string;
}

export type AccessibilityFeatureKey =
  | 'tts'
  | 'highContrastLargeFont'
  | 'directionalAudioVibration'
  | 'subtitlesVisualFirst'
  | 'signLanguageAvatar'
  | 'tapInsteadOfDragBigButtons'
  | 'singleSwitchScanning'
  | 'buttonRemapSensitivity'
  | 'noTimerPausableSlow'
  | 'disableVibration'
  | 'fewChoicesStart2'
  | 'instantFeedbackReward'
  | 'visualSchedule'
  | 'sensoryReductionMode'
  | 'multiLevelHints'
  | 'friendlyFixedCharacter'
  | 'dyslexiaFriendlyFont'
  | 'familiarVoice';

export interface AccessibilityFeatureMeta {
  key: AccessibilityFeatureKey;
  label: string;
  description: string;
  autoCategories: DisabilityCategoryId[];
}

export type GameTemplateId =
  | 'wave_play_ar_world'
  | 'whack_a_mole'
  | 'fill_in_blank'
  | 'card_matching'
  | 'categorize'
  | 'race_finish'
  | 'subway_runner'
  | 'fishing'
  | 'answer_meteor'
  | 'escape_the_school'
  | 'quiz_jenga_3d'
  | 'bear_cashier'
  | 'midnight_hangman'
  | 'community_shop';

export interface GameTemplateMeta {
  id: GameTemplateId;
  name: string;
  description: string;
  iconName: string;
  bestFor: DisabilityCategoryId[];
  mismatchAdvice?: {
    [key in DisabilityCategoryId]?: string;
  };
}

export interface ContentChoice {
  id: string;
  text: string;
  isCorrect?: boolean;
}

export interface ContentItem {
  id: string;
  title: string;
  description: string;
  category: 'vocab' | 'fact' | 'step' | 'situation';
  mediaType: 'image' | 'audio' | 'none';
  mediaPlaceholder: string; // e.g. SVG symbol or descriptive emoji icon
  choices?: ContentChoice[];
  correctChoiceId?: string;
  pairs?: Array<{ pair_id?: string; left?: { text: string }; right?: { text: string } }>;
  left?: { text: string };
  right?: { text: string };
  categories?: any[];
  // Specific metadata for templates:
  isSafe?: boolean; // For Safety game (true = ปลอดภัย, false = อันตราย)
  orderIndex?: number; // For Sequence game
  missingLetterWord?: string; // For Missing letter game (e.g. "แปรงฟัน")
  missingLetterIndex?: number; // index of missing character (e.g. 1)
  missingLetterAnswer?: string; // correct character (e.g. "ป")
  matchingPairId?: string; // For matching
  itemCount?: number; // For count matching
}

export interface GameRecommendation {
  templateId: GameTemplateId;
  name: string;
  reason: string;
  status?: 'ready' | 'partial' | 'unsupported';
  questionCount?: number;
}

export interface ExtractedLesson {
  id: string;
  title: string;
  objective: string;
  sourceUrl: string;
  sourceType: 'pdf' | 'video';
  rawContent?: string;
  keywords?: string[];
  categories?: string[];
  target_levels?: string[];
  key_points?: string[];
  items: ContentItem[];
  recommendation?: {
    contentLength?: 'low' | 'medium' | 'high';
    recommendedTemplates: GameRecommendation[];
    gameQuestionSets?: Array<{
      gameTemplateId: string;
      gameName: string;
      status: 'ready' | 'partial' | 'unsupported';
      questionCount: number;
    }>;
  };
}

export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'adaptive';

export interface GameConfig {
  lesson: ExtractedLesson;
  targetDisabilities: DisabilityCategoryId[];
  subTraits?: string[];
  features: Record<AccessibilityFeatureKey, boolean>;
  mediaFeatures?: MediaFeaturesConfig;
  autoEnabledFeatures: AccessibilityFeatureKey[];
  templateId: GameTemplateId;
  matchingSubMode?: 'image_image' | 'sound_image' | 'spot_diff' | 'count_number';
  difficulty: DifficultyLevel;
  choicesCount: 2 | 3 | 4;
  hintTimeSec: number;
  sessionTimeMin: 10 | 15 | 20;
  timerEnabled: boolean;
  characterGender: 'boy' | 'girl';
}

export interface PlayLogEntry {
  timestamp: string;
  questionNumber: number;
  questionTitle: string;
  isCorrect: boolean;
  attempts: number;
  timeSpentSec: number;
  hintsUsed: number;
  difficultyAtMoment: string;
  notes?: string;
}
