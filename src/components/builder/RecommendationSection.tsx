import React from 'react';
import { Sparkles, CheckCircle2, ArrowRight, Volume2, SpellCheck, Grid2x2, Layers, Flag, Zap, Anchor } from 'lucide-react';
import { GameTemplateId, GameRecommendation } from '../../types';
import { GAME_TEMPLATES } from '../../services/gameService';

interface RecommendationSectionProps {
  recommendations: GameRecommendation[];
  selectedTemplateId: GameTemplateId | null;
  onSelectTemplate: (templateId: GameTemplateId) => void;
}

export const RecommendationSection: React.FC<RecommendationSectionProps> = ({
  recommendations,
  selectedTemplateId,
  onSelectTemplate
}) => {
  if (!recommendations || recommendations.length === 0) {
    return null;
  }

  const getTemplateIcon = (id: string) => {
    switch (id) {
      case 'wave_play_ar_world':
    case 'whack_a_mole': return <Volume2 className="w-4 h-4 text-zinc-800" />;
      case 'fill_in_blank': return <SpellCheck className="w-4 h-4 text-zinc-800" />;
      case 'card_matching': return <Grid2x2 className="w-4 h-4 text-zinc-800" />;
      case 'categorize': return <Layers className="w-4 h-4 text-zinc-800" />;
      case 'race_finish': return <Flag className="w-4 h-4 text-zinc-800" />;
      case 'subway_runner': return <Zap className="w-4 h-4 text-zinc-800" />;
      case 'fishing': return <Anchor className="w-4 h-4 text-zinc-800" />;
      default: return <Sparkles className="w-4 h-4 text-zinc-800" />;
    }
  };

  return (
    <div className="bg-[#FBF6E9] rounded-2xl border-2 border-[#5E4225] p-3.5 sm:p-4 shadow-[0_2.5px_0_#5E4225] transition-all">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#DCA446] to-[#A07026] text-[#2C1A06] border border-[#5E4225] text-xs font-extrabold flex items-center justify-center shrink-0 shadow-xs">
            <Sparkles className="w-3.5 h-3.5" />
          </span>
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-[#38250C] flex items-center gap-1.5">
              <span>เกมแนะนำ</span>
            </h3>
          </div>
        </div>
        <span className="text-[11px] font-extrabold text-[#38250C] bg-[#EBD9B2] border border-[#5E4225] px-2.5 py-0.5 rounded-full">
          {recommendations.length} เกม
        </span>
      </div>

      {/* Cards list */}
      <div className="grid grid-cols-1 gap-2">
        {recommendations.map((rec) => {
          const isSelected = selectedTemplateId === rec.templateId;
          const templateMeta = GAME_TEMPLATES.find(t => t.id === rec.templateId);
          const displayName = templateMeta?.name || rec.name;

          return (
            <div
              key={rec.templateId}
              className={`p-3 rounded-xl border-2 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                isSelected
                  ? 'bg-[#EBD9B2] border-[#5E4225] ring-2 ring-[#DCA446] shadow-xs'
                  : 'bg-[#FFFDF7] border-[#8A6A45] hover:border-[#5E4225] hover:bg-[#F3E7CE]'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <div className="p-2 rounded-lg bg-[#EBD9B2] border border-[#5E4225] shrink-0 mt-0.5 sm:mt-0 text-[#5E4225]">
                  {getTemplateIcon(rec.templateId)}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-extrabold text-xs sm:text-sm text-[#38250C]">
                      {displayName}
                    </span>
                    {rec.questionCount && rec.questionCount > 0 ? (
                      <span className="text-[10px] font-extrabold bg-[#DCA446] text-[#2C1A06] px-2 py-0.5 rounded-full border border-[#5E4225]">
                        พร้อม {rec.questionCount} ข้อ
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs text-[#5C3D1E] mt-1 leading-relaxed">
                    • {rec.reason}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectTemplate(rec.templateId as GameTemplateId)}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold shrink-0 transition-all cursor-pointer flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-[#5E4225] text-white shadow-xs'
                    : 'bg-[#DCA446] hover:bg-[#E5BA5A] text-[#2C1A06] border border-[#5E4225]'
                }`}
              >
                {isSelected ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>เลือกอยู่</span>
                  </>
                ) : (
                  <>
                    <span>เลือกเกมนี้</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

