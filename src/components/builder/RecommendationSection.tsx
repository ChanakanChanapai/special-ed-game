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
    <div className="bg-[#EBD9B2]/50 backdrop-blur-[2px] rounded-xl border border-[#7A2E1D]/35 p-3 sm:p-3.5 shadow-[0_1.5px_3px_rgba(94,66,37,0.12)] transition-all">
      {/* Header */}
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-[#8C2418] text-[#FFF7E8] text-[10px] font-black flex items-center justify-center shrink-0 shadow-xs">
            <Sparkles className="w-3 h-3" />
          </span>
          <div>
            <h3 className="text-xs sm:text-sm font-extrabold text-[#38250C] flex items-center gap-1.5">
              <span>เกมแนะนำสำหรับเนื้อหานี้</span>
            </h3>
          </div>
        </div>
        <span className="text-[10px] font-extrabold text-[#8C2418] bg-[#E4CF9F]/80 border border-[#7A2E1D]/30 px-2 py-0.5 rounded-full">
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
              className={`p-2.5 rounded-lg border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 ${
                isSelected
                  ? 'bg-[#E4CF9F] border-[#8C2418] ring-1 ring-[#8C2418] shadow-xs'
                  : 'bg-[#FFFDF9]/85 border-[#7A2E1D]/25 hover:border-[#8C2418]/60 hover:bg-[#F3E7CE]'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <div className="p-1.5 rounded-md bg-[#DFCA9E] border border-[#7A2E1D]/25 shrink-0 mt-0.5 sm:mt-0 text-[#8C2418]">
                  {getTemplateIcon(rec.templateId)}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-extrabold text-xs sm:text-[13px] text-[#38250C]">
                      {displayName}
                    </span>
                    {rec.questionCount && rec.questionCount > 0 ? (
                      <span className="text-[10px] font-extrabold bg-[#DCA446] text-[#2C1A06] px-2 py-0.5 rounded-full border border-[#7A2E1D]/30">
                        พร้อม {rec.questionCount} ข้อ
                      </span>
                    ) : null}
                  </div>
                  <p className="text-[11px] text-[#5C3D1E] mt-0.5 leading-relaxed">
                    • {rec.reason}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectTemplate(rec.templateId as GameTemplateId)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-extrabold shrink-0 transition-all cursor-pointer flex items-center gap-1 ${
                  isSelected
                    ? 'bg-[#8C2418] text-[#FFF7E8] shadow-xs'
                    : 'bg-[#DCA446] hover:bg-[#E5BA5A] text-[#2C1A06] border border-[#7A2E1D]/40'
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

