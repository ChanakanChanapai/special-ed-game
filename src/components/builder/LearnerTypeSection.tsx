import React from 'react';
import {
  Eye,
  Ear,
  Activity,
  HeartHandshake,
  Brain,
  Puzzle,
  BookOpen,
  Check
} from 'lucide-react';
import {
  DisabilityCategoryId,
  AccessibilityFeatureKey,
  DifficultyLevel
} from '../../types';
import {
  DISABILITY_CATEGORIES,
  computeAutoFeatures
} from '../../services/gameService';

interface LearnerTypeSectionProps {
  selectedCategories: DisabilityCategoryId[];
  onCategoriesChange: (cats: DisabilityCategoryId[]) => void;
  features: Record<AccessibilityFeatureKey, boolean>;
  onFeaturesChange: (features: Record<AccessibilityFeatureKey, boolean>) => void;
  autoEnabledKeys: AccessibilityFeatureKey[];
  difficulty: DifficultyLevel;
  onDifficultyChange: (diff: DifficultyLevel) => void;
  choicesCount: 2 | 3 | 4;
  onChoicesCountChange: (count: 2 | 3 | 4) => void;
  hintTimeSec: number;
  onHintTimeSecChange: (sec: number) => void;
  sessionTimeMin: 10 | 15 | 20;
  onSessionTimeMinChange: (min: 10 | 15 | 20) => void;
  timerEnabled: boolean;
  onTimerEnabledChange: (enabled: boolean) => void;
  disabled?: boolean;
}

export const LearnerTypeSection: React.FC<LearnerTypeSectionProps> = ({
  selectedCategories,
  onCategoriesChange,
  features,
  onFeaturesChange,
  autoEnabledKeys,
  difficulty,
  onDifficultyChange,
  choicesCount,
  onChoicesCountChange,
  hintTimeSec,
  onHintTimeSecChange,
  sessionTimeMin,
  onSessionTimeMinChange,
  timerEnabled,
  onTimerEnabledChange,
  disabled = false
}) => {
  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Eye':
        return <Eye className="w-4 h-4" />;
      case 'Ear':
        return <Ear className="w-4 h-4" />;
      case 'Activity':
        return <Activity className="w-4 h-4" />;
      case 'HeartHandshake':
        return <HeartHandshake className="w-4 h-4" />;
      case 'Brain':
        return <Brain className="w-4 h-4" />;
      case 'Puzzle':
        return <Puzzle className="w-4 h-4" />;
      case 'BookOpen':
        return <BookOpen className="w-4 h-4" />;
      default:
        return <Brain className="w-4 h-4" />;
    }
  };

  const handleToggleCategory = (catId: DisabilityCategoryId) => {
    let nextCategories: DisabilityCategoryId[];
    if (selectedCategories.includes(catId)) {
      nextCategories = selectedCategories.filter(id => id !== catId);
    } else {
      nextCategories = [...selectedCategories, catId];
    }
    onCategoriesChange(nextCategories);

    const { features: nextFeatures } = computeAutoFeatures(nextCategories);
    if (nextCategories.includes('intellectual') || nextCategories.includes('autism')) {
      onChoicesCountChange(2);
      onDifficultyChange('adaptive');
      onTimerEnabledChange(false);
    }
    onFeaturesChange(nextFeatures);
  };

  return (
    <section className="bg-[#FBF6E9] rounded-2xl border-2 border-[#5E4225] p-3.5 sm:p-4 shadow-[0_2.5px_0_#5E4225]" aria-labelledby="section-2-heading">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#DCA446] to-[#A07026] text-[#2C1A06] border border-[#5E4225] text-xs font-extrabold flex items-center justify-center shadow-xs">
            2
          </span>
          <h2 id="section-2-heading" className="text-sm sm:text-base font-extrabold text-[#38250C]">
            ประเภทผู้เรียน
          </h2>
        </div>
        <span className="text-xs font-extrabold text-[#38250C] bg-[#EBD9B2] px-2.5 py-0.5 rounded-full border border-[#5E4225]">
          เลือก {selectedCategories.length}/7
        </span>
      </div>

      {/* 7 Disability Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 gap-2">
        {DISABILITY_CATEGORIES.map(cat => {
          const isSelected = selectedCategories.includes(cat.id);

          return (
            <button
              key={cat.id}
              type="button"
              disabled={disabled}
              onClick={() => handleToggleCategory(cat.id)}
              className={`text-left p-2.5 rounded-xl border-2 transition-all flex items-center justify-between gap-2 cursor-pointer ${
                disabled
                  ? 'opacity-50 cursor-not-allowed bg-[#EBD9B2]/50 border-[#8A6A45] text-[#8C7A58]'
                  : isSelected
                  ? 'bg-gradient-to-r from-[#C9883E] to-[#B57428] border-[#5E4225] text-[#FFF8E7] shadow-[0_2px_0_#5E4225] -translate-y-0.5'
                  : 'bg-[#FFFDF7] border-[#8A6A45] text-[#38250C] hover:bg-[#F3E7CE] hover:border-[#5E4225] shadow-[0_1.5px_0_#8A6A45]'
              }`}
              aria-pressed={isSelected}
            >
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className={`p-1.5 rounded-lg shrink-0 ${
                    isSelected ? 'bg-[#5E4225] text-[#FFF8E7]' : 'bg-[#EBD9B2] text-[#5E4225]'
                  }`}
                >
                  {getCategoryIcon(cat.iconName)}
                </div>
                <span className="text-xs font-extrabold truncate">{cat.name.split(' (')[0]}</span>
              </div>

              <div
                className={`w-4 h-4 rounded-md flex items-center justify-center shrink-0 border-2 ${
                  isSelected ? 'bg-[#5E4225] border-[#5E4225] text-white' : 'border-[#8A6A45] bg-[#FFFDF7]'
                }`}
              >
                {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
