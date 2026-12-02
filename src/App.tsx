/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Header, AppView } from './components/Header';
import { ContentSection } from './components/builder/ContentSection';
import { LearnerTypeSection } from './components/builder/LearnerTypeSection';
import { TemplateSection } from './components/builder/TemplateSection';
import { RecommendationSection } from './components/builder/RecommendationSection';
import { CreateGameButton } from './components/builder/CreateGameButton';
import { TemplateShowcase } from './components/builder/TemplateShowcase';
import { InteractiveBook } from './components/book/InteractiveBook';
import { StorybookMagicBackground } from './components/book/StorybookMagicBackground';
import { GameContainer } from './components/game/GameContainer';
import { ExtractedLessonView } from './components/game/ExtractedLessonView';
import { QuestionEditorView } from './components/game/QuestionEditorView';
import { TeacherHelpModal } from './components/TeacherHelpModal';
import { FieldJournalTooltip } from './components/FieldJournalTooltip';
import { FileText, Sparkles, Gamepad2, ArrowRight, Columns2, Maximize } from 'lucide-react';
import { BearMascot } from './components/BearMascot';
import {
  ExtractedLesson,
  DisabilityCategoryId,
  AccessibilityFeatureKey,
  GameTemplateId,
  DifficultyLevel,
  GameConfig,
  ContentItem,
  MediaFeaturesConfig
} from './types';
import {
  computeAutoFeatures,
  computeMediaFeaturesPreset,
  generateGame,
  generateQuestionsForTemplate,
  GAME_TEMPLATES
} from './services/gameService';

export default function App() {
  // Section 1: Extracted lesson (Stage 1)
  const [lesson, setLesson] = useState<ExtractedLesson | null>(null);
  const [isExtracting, setIsExtracting] = useState<boolean>(false);

  // Section 2: Selected learner types & Accessibility features
  const [selectedCategories, setSelectedCategories] = useState<DisabilityCategoryId[]>([]);
  const [selectedSubTraits, setSelectedSubTraits] = useState<string[]>([]);
  const [features, setFeatures] = useState<Record<AccessibilityFeatureKey, boolean>>(() => {
    const { features: initialFeatures } = computeAutoFeatures([]);
    return initialFeatures;
  });
  const [mediaFeatures, setMediaFeatures] = useState<MediaFeaturesConfig>(() =>
    computeMediaFeaturesPreset([])
  );
  const [autoEnabledKeys, setAutoEnabledKeys] = useState<AccessibilityFeatureKey[]>([]);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('adaptive');
  const [choicesCount, setChoicesCount] = useState<2 | 3 | 4>(3);
  const [hintTimeSec, setHintTimeSec] = useState<number>(15);
  const [sessionTimeMin, setSessionTimeMin] = useState<10 | 15 | 20>(15);
  const [timerEnabled, setTimerEnabled] = useState<boolean>(false);

  // Section 3: Selected Game Template
  const [selectedTemplateId, setSelectedTemplateId] = useState<GameTemplateId | null>(null);

  // Section 4 / Stage 2: Questions list (Created & Editable)
  const [questions, setQuestions] = useState<ContentItem[]>([]);
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState<boolean>(false);

  // Stage 3: Game Preview & Active Config
  const [isGeneratingGame, setIsGeneratingGame] = useState<boolean>(false);
  const [activeGameConfig, setActiveGameConfig] = useState<GameConfig | null>(null);

  // Right Panel Active Tab: 'content' (เนื้อหาบทเรียน) | 'questions' (รายการคำถาม) | 'game' (พรีวิวเกม)
  const [rightPanelTab, setRightPanelTab] = useState<'content' | 'questions' | 'game'>('content');

  // Split View (ครึ่งหน้า 50%) vs Full Width View (เต็มหน้า 100%) for Game Preview
  const [isExpandedFullWidth, setIsExpandedFullWidth] = useState<boolean>(false);

  // Help Modal state
  const [isHelpModalOpen, setIsHelpModalOpen] = useState<boolean>(false);

  // Top navigation view: 'showcase' (หน้าแรกตัวอย่างเทมเพลตเกม) | 'builder' (หน้าสร้างเกม)
  const [currentView, setCurrentView] = useState<AppView>('showcase');
  const [bookSpread, setBookSpread] = useState<number>(1);

  // Handle category changes and update auto features
  const handleCategoriesChange = (nextCats: DisabilityCategoryId[]) => {
    setSelectedCategories(nextCats);
    const { autoKeys } = computeAutoFeatures(nextCats);
    setAutoEnabledKeys(autoKeys);
    setMediaFeatures(computeMediaFeaturesPreset(nextCats, selectedSubTraits));
  };

  const handleSubTraitsChange = (nextTraits: string[]) => {
    setSelectedSubTraits(nextTraits);
    setMediaFeatures(computeMediaFeaturesPreset(selectedCategories, nextTraits));
  };

  // When lesson is extracted (Stage 1: Content First)
  const handleLessonExtracted = (extracted: ExtractedLesson | null) => {
    setLesson(extracted);
    setQuestions([]);
    setActiveGameConfig(null);
    setRightPanelTab('content');
  };

  // When user clicks "สร้างคำถาม" (Stage 2: Generate Questions for selected template)
  const handleGenerateQuestions = async () => {
    if (!lesson || !selectedTemplateId) return;

    setIsGeneratingQuestions(true);
    try {
      const primaryCat = selectedCategories[0] || 'intellectual';
      const res = await generateQuestionsForTemplate({
        lesson,
        disabilityType: primaryCat,
        gameTemplate: selectedTemplateId
      });

      setQuestions(res.questions);
      setRightPanelTab('questions');
    } catch (err: any) {
      console.error('Error generating questions:', err);
      alert(err?.message || 'เกิดข้อผิดพลาดในการสร้างคำถาม');
    } finally {
      setIsGeneratingQuestions(false);
    }
  };

  // When user clicks "สร้างเกม" (Stage 3: Assemble & Play Game)
  const handleGenerateGame = async () => {
    if (!lesson || !selectedTemplateId || questions.length === 0) return;

    setIsGeneratingGame(true);
    const lessonWithQuestions: ExtractedLesson = {
      ...lesson,
      items: questions
    };

    const newConfig: GameConfig = {
      lesson: lessonWithQuestions,
      targetDisabilities: selectedCategories,
      subTraits: selectedSubTraits,
      features,
      mediaFeatures,
      autoEnabledFeatures: autoEnabledKeys,
      templateId: selectedTemplateId,
      difficulty,
      choicesCount,
      hintTimeSec,
      sessionTimeMin,
      timerEnabled,
      characterGender: 'boy'
    };

    try {
      await generateGame(newConfig);
      setActiveGameConfig(newConfig);
      setRightPanelTab('game');
    } catch (err: any) {
      console.error('Error generating game:', err);
      alert(err?.message || 'เกิดข้อผิดพลาดในการสร้างเกม');
    } finally {
      setIsGeneratingGame(false);
    }
  };
  return (
    <div className="relative h-screen w-screen max-w-[100vw] overflow-hidden bg-[#0B0C1E] flex flex-col font-['Noto_Sans_Thai',sans-serif]">
      {/* Handcrafted 2D Pure Vector Storybook Celestial Frame (No raster images) */}
      <StorybookMagicBackground />

      <main className="relative z-10 w-full h-full min-h-0 overflow-hidden flex items-center justify-center p-2 sm:p-3 md:p-4">
        <InteractiveBook
          currentSpread={bookSpread}
          onSpreadChange={(spread) => {
            setBookSpread(spread);
            if (spread === 4) {
              setCurrentView('builder');
            } else {
              setCurrentView('showcase');
            }
          }}
          onOpenHelpModal={() => setIsHelpModalOpen(true)}
          lesson={lesson}
          isExtracting={isExtracting}
          setIsExtracting={setIsExtracting}
          selectedCategories={selectedCategories}
          selectedSubTraits={selectedSubTraits}
          features={features}
          mediaFeatures={mediaFeatures}
          autoEnabledKeys={autoEnabledKeys}
          difficulty={difficulty}
          choicesCount={choicesCount}
          hintTimeSec={hintTimeSec}
          sessionTimeMin={sessionTimeMin}
          timerEnabled={timerEnabled}
          selectedTemplateId={selectedTemplateId}
          questions={questions}
          isGeneratingQuestions={isGeneratingQuestions}
          isGeneratingGame={isGeneratingGame}
          activeGameConfig={activeGameConfig}
          onLessonExtracted={handleLessonExtracted}
          onCategoriesChange={handleCategoriesChange}
          onSubTraitsChange={handleSubTraitsChange}
          onFeaturesChange={setFeatures}
          onMediaFeaturesChange={setMediaFeatures}
          onDifficultyChange={setDifficulty}
          onChoicesCountChange={setChoicesCount}
          onHintTimeChange={setHintTimeSec}
          onSessionTimeChange={setSessionTimeMin}
          onTimerEnabledChange={setTimerEnabled}
          onTemplateSelect={setSelectedTemplateId}
          onGenerateQuestions={handleGenerateQuestions}
          onGenerateGame={handleGenerateGame}
          onQuestionsChange={setQuestions}
        />
      </main>

      {/* Teacher IEP Help Modal */}
      {isHelpModalOpen && (
        <TeacherHelpModal onClose={() => setIsHelpModalOpen(false)} />
      )}

      {/* Unified Field Journal Tooltip Layer */}
      <FieldJournalTooltip />
    </div>
  );
}
