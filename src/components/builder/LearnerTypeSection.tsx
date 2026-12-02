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
  DifficultyLevel,
  MediaFeaturesConfig
} from '../../types';
import {
  DISABILITY_CATEGORIES,
  LEARNER_SUB_TRAITS,
  computeAutoFeatures,
  computeMediaFeaturesPreset
} from '../../services/gameService';

interface LearnerTypeSectionProps {
  selectedCategories: DisabilityCategoryId[];
  onCategoriesChange: (cats: DisabilityCategoryId[]) => void;
  selectedSubTraits?: string[];
  onSubTraitsChange?: (traits: string[]) => void;
  features: Record<AccessibilityFeatureKey, boolean>;
  onFeaturesChange: (features: Record<AccessibilityFeatureKey, boolean>) => void;
  mediaFeatures?: MediaFeaturesConfig;
  onMediaFeaturesChange?: (mf: MediaFeaturesConfig) => void;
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

const CATEGORY_DISPLAY_NAMES: Record<string, { title: string; subtitle?: string }> = {
  visual: { title: 'ผู้พิการทางด้านการมองเห็น', subtitle: 'สายตาเลือนราง / ตาบอด' },
  hearing: { title: 'ผู้พิการทางด้านการได้ยิน', subtitle: 'หูตึง / สื่อความหมาย' },
  physical: { title: 'ผู้พิการทางด้านร่างกาย & เคลื่อนไหว', subtitle: 'กล้ามเนื้อมือ / สวิตช์เดี่ยว' },
  behavioral: { title: 'ผู้พิการทางด้านสมาธิสั้น & พฤติกรรม', subtitle: 'ADHD / รอบเล่นสั้น' },
  intellectual: { title: 'ผู้พิการทางด้านสติปัญญา', subtitle: 'เข้าใจง่าย / 2 ตัวเลือก' },
  autism: { title: 'ผู้พิการทางด้านออทิสติก', subtitle: 'ลดสิ่งเร้า / กิจวัตรภาพ' },
  ld: { title: 'ผู้พิการทางด้านการเรียนรู้ (LD)', subtitle: 'อ่านเขียน / ฟอนต์ช่วยอ่าน' },
};

export const LearnerTypeSection: React.FC<LearnerTypeSectionProps> = ({
  selectedCategories,
  onCategoriesChange,
  selectedSubTraits = [],
  onSubTraitsChange,
  features,
  onFeaturesChange,
  mediaFeatures,
  onMediaFeaturesChange,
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

    // Filter out sub-traits whose category was deselected
    const validTraitIds = new Set(
      nextCategories.flatMap(id => (LEARNER_SUB_TRAITS[id] || []).map(t => t.id))
    );
    const nextTraits = selectedSubTraits.filter(t => validTraitIds.has(t));
    if (onSubTraitsChange && nextTraits.length !== selectedSubTraits.length) {
      onSubTraitsChange(nextTraits);
    }

    const { features: nextFeatures } = computeAutoFeatures(nextCategories);
    if (nextCategories.includes('intellectual') || nextCategories.includes('autism')) {
      onChoicesCountChange(2);
      onDifficultyChange('adaptive');
      onTimerEnabledChange(false);
    }
    onFeaturesChange(nextFeatures);

    if (onMediaFeaturesChange) {
      onMediaFeaturesChange(computeMediaFeaturesPreset(nextCategories, nextTraits));
    }
  };

  return (
    <section className="bg-[#EBD9B2]/50 backdrop-blur-[2px] rounded-xl border border-[#7A2E1D]/35 p-2.5 sm:p-3 shadow-[0_1.5px_3px_rgba(94,66,37,0.12)] min-w-0" aria-labelledby="section-2-heading">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-5 h-5 rounded-full bg-[#8C2418] text-[#FFF7E8] text-xs font-extrabold flex items-center justify-center shadow-xs shrink-0">
            2
          </span>
          <h2 id="section-2-heading" className="text-sm font-extrabold text-[#8C2418] tracking-tight truncate">
            ประเภทผู้เรียน
          </h2>
        </div>
        <span className="text-[10px] sm:text-[11px] font-extrabold text-[#7A2414] bg-[#DFCA9E] border border-[#7A2E1D]/30 px-2 py-0.5 rounded-full shrink-0">
          เลือก {selectedCategories.length}/7
        </span>
      </div>

      {/* 7 Disability Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
        {DISABILITY_CATEGORIES.map(cat => {
          const isSelected = selectedCategories.includes(cat.id);
          const display = CATEGORY_DISPLAY_NAMES[cat.id] || { title: cat.name };

          return (
            <button
              key={cat.id}
              type="button"
              disabled={disabled}
              onClick={() => handleToggleCategory(cat.id)}
              className={`text-left p-1.5 sm:p-2 rounded-lg border transition-all flex items-center justify-between gap-1.5 min-w-0 cursor-pointer ${
                disabled
                  ? 'opacity-50 cursor-not-allowed bg-[#EBD9B2]/50 border-[#8A6A45] text-[#8C7A58]'
                  : isSelected
                  ? 'bg-[#8C2418] text-[#FFF7E8] border-[#5A160F] shadow-[0_2px_0_#5A160F]'
                  : 'bg-[#FFFDF9]/85 hover:bg-[#FFFDF9] border-[#7A2E1D]/30 text-[#38250C] shadow-[0_1px_2px_rgba(94,66,37,0.06)]'
              }`}
              aria-pressed={isSelected}
            >
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <div
                  className={`p-1.5 rounded-md shrink-0 ${
                    isSelected ? 'bg-[#5A160F] text-[#F5D273]' : 'bg-[#DFCA9E] text-[#7A2E1D]'
                  }`}
                >
                  {getCategoryIcon(cat.iconName)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-extrabold leading-tight truncate">
                    {display.title}
                  </div>
                  {display.subtitle && (
                    <div className={`text-[9.5px] leading-tight mt-0.5 truncate ${isSelected ? 'text-[#F5E6C8]/85' : 'text-[#7A4E15]/85'}`}>
                      {display.subtitle}
                    </div>
                  )}
                </div>
              </div>

              <div
                className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                  isSelected ? 'bg-[#DCA446] border-[#2E1C08] text-[#2E1C08]' : 'border-[#7A2E1D]/40 bg-[#FFFDF9]'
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
