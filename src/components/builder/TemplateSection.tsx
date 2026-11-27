import React from 'react';
import {
  Volume2,
  Grid2x2,
  Flag,
  SpellCheck,
  Check,
  AlertTriangle,
  Layers,
  Zap,
  Anchor
} from 'lucide-react';
import { GameTemplateId, DisabilityCategoryId } from '../../types';
import { GAME_TEMPLATES } from '../../services/gameService';

interface TemplateSectionProps {
  selectedTemplateId: GameTemplateId | null;
  onTemplateChange: (id: GameTemplateId) => void;
  selectedCategories: DisabilityCategoryId[];
  disabled?: boolean;
  recommendedTemplateIds?: GameTemplateId[];
}

export const TemplateSection: React.FC<TemplateSectionProps> = ({
  selectedTemplateId,
  onTemplateChange,
  selectedCategories,
  disabled = false,
  recommendedTemplateIds = []
}) => {
  const getTemplateIcon = (iconName: string) => {
    switch (iconName) {
      case 'Volume2':
        return <Volume2 className="w-4 h-4" />;
      case 'SpellCheck':
        return <SpellCheck className="w-4 h-4" />;
      case 'Grid2x2':
        return <Grid2x2 className="w-4 h-4" />;
      case 'Layers':
        return <Layers className="w-4 h-4" />;
      case 'Flag':
        return <Flag className="w-4 h-4" />;
      case 'Zap':
        return <Zap className="w-4 h-4" />;
      case 'Anchor':
        return <Anchor className="w-4 h-4" />;
      default:
        return <Layers className="w-4 h-4" />;
    }
  };

  const currentTemplate = GAME_TEMPLATES.find(t => t.id === selectedTemplateId);

  // Check compatibility warnings
  const warnings: string[] = [];
  if (currentTemplate?.mismatchAdvice) {
    for (const catId of selectedCategories) {
      if (currentTemplate.mismatchAdvice[catId]) {
        warnings.push(currentTemplate.mismatchAdvice[catId]!);
      }
    }
  }

  return (
    <section className="bg-[#EBD9B2]/50 backdrop-blur-[2px] rounded-xl border border-[#7A2E1D]/35 p-3 sm:p-3.5 shadow-[0_1.5px_3px_rgba(94,66,37,0.12)]" aria-labelledby="section-3-heading">
      {/* Header */}
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-[#8C2418] text-[#FFF7E8] text-xs font-extrabold flex items-center justify-center shadow-xs">
            3
          </span>
          <h2 id="section-3-heading" className="text-sm font-extrabold text-[#8C2418] tracking-tight">
            เทมเพลตเกม
          </h2>
        </div>
        <span className="text-[10px] sm:text-[11px] font-extrabold text-[#7A2414] bg-[#DFCA9E] border border-[#7A2E1D]/30 px-2 py-0.5 rounded-full">
          เลือก 1 เกม
        </span>
      </div>

      {/* 7 Templates Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-2">
        {GAME_TEMPLATES.map(tpl => {
          const isSelected = selectedTemplateId === tpl.id;

          return (
            <button
              key={tpl.id}
              type="button"
              disabled={disabled}
              onClick={() => onTemplateChange(tpl.id)}
              className={`p-2 rounded-lg border text-left transition-all flex flex-col justify-between cursor-pointer ${
                disabled
                  ? 'opacity-50 cursor-not-allowed bg-[#EBD9B2]/50 border-[#8A6A45]'
                  : isSelected
                  ? 'border-[#5A160F] bg-[#8C2418] text-[#FFF7E8] shadow-[0_2px_0_#5A160F] -translate-y-0.5'
                  : 'border-[#7A2E1D]/30 bg-[#FFFDF9]/85 hover:bg-[#FFFDF9] text-[#38250C] shadow-[0_1px_2px_rgba(94,66,37,0.06)]'
              }`}
              aria-pressed={isSelected}
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5">
                    <div
                      className={`p-1.5 rounded-md ${
                        isSelected ? 'bg-[#5A160F] text-[#F5D273]' : 'bg-[#DFCA9E] text-[#7A2E1D]'
                      }`}
                    >
                      {getTemplateIcon(tpl.iconName)}
                    </div>
                    {recommendedTemplateIds.includes(tpl.id) && (
                      <span className="text-[9px] bg-[#DCA446] text-[#2E1C08] border border-[#2E1C08]/50 font-extrabold px-1.5 py-0.5 rounded shadow-2xs">
                        แนะนำ
                      </span>
                    )}
                  </div>

                  <div
                    className={`w-4 h-4 rounded flex items-center justify-center border ${
                      isSelected ? 'bg-[#DCA446] border-[#2E1C08] text-[#2E1C08]' : 'border-[#7A2E1D]/40 bg-[#FFFDF9]'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                </div>

                <div className="font-extrabold text-xs leading-tight">{tpl.name}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Accommodation Warning if applicable */}
      {warnings.length > 0 && (
        <div className="p-2.5 bg-[#FFFDF7] border-2 border-[#DCA446] rounded-xl flex items-start gap-2 text-xs text-[#38250C] mt-2 shadow-xs">
          <AlertTriangle className="w-4 h-4 text-[#A07026] shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="font-extrabold text-[#7A4E15]">การปรับทางเลือกเข้าถึงอัตโนมัติ:</span>
            {warnings.map((w, idx) => (
              <p key={idx} className="text-[11px] text-[#5C3D1E]">
                • {w}
              </p>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
