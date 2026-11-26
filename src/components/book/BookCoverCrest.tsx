import React from 'react';

export const BookCoverCrest: React.FC<{ className?: string; title?: string }> = ({
  className = '',
  title = 'คลังเกมเพื่อการศึกษา'
}) => {
  return (
    <div className={`relative flex flex-col items-center justify-center select-none ${className}`}>
      {/* Outer Golden Magical Aura */}
      <div className="absolute inset-0 bg-[#E8BA55]/10 rounded-full blur-2xl pointer-events-none" />

      {/* Main Grimoire Celestial Crest */}
      <div className="relative w-64 sm:w-72 h-64 sm:h-72 flex flex-col items-center justify-center">
        {/* Constellation Star Sparkles - Surrounding the Moon (matching image 2) */}
        {/* Top 8-point gold star */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 flex items-center justify-center">
          <svg className="w-10 h-10 text-[#F4D068] drop-shadow-[0_0_8px_rgba(244,208,104,0.7)]" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0L14 9L23 7L16 12L23 17L14 15L12 24L10 15L1 17L8 12L1 7L10 9Z" stroke="#7A561E" strokeWidth="0.8" />
          </svg>
        </div>

        {/* Top-Right 4-point Star */}
        <div className="absolute top-8 right-8 text-[#F4D068] text-xl drop-shadow-[0_0_6px_rgba(244,208,104,0.6)]">
          ✦
        </div>

        {/* Top-Left Star */}
        <div className="absolute top-12 left-8 text-[#F4D068] text-lg drop-shadow-[0_0_5px_rgba(244,208,104,0.5)]">
          ★
        </div>

        {/* Mid-Left Star */}
        <div className="absolute top-28 left-4 text-[#F4D068] text-base drop-shadow-[0_0_5px_rgba(244,208,104,0.5)]">
          ✦
        </div>

        {/* Mid-Right Star */}
        <div className="absolute top-28 right-5 text-[#F4D068] text-base drop-shadow-[0_0_5px_rgba(244,208,104,0.5)]">
          ★
        </div>

        {/* Center Large Glowing Golden Crescent Moon */}
        <div className="relative w-36 h-36 sm:w-40 sm:h-40 flex items-center justify-center my-auto">
          <svg
            className="w-full h-full text-[#E8BA55] filter drop-shadow-[0_0_15px_rgba(232,186,85,0.65)] transform -rotate-12 hover:scale-105 transition-transform duration-300"
            viewBox="0 0 100 100"
            fill="currentColor"
          >
            {/* Outer antique gold moon with rich shading */}
            <path
              d="M50 8C60 8 70 12 77 20C65 24 55 35 55 50C55 65 65 76 77 80C70 88 60 92 50 92C26.8 92 8 73.2 8 50C8 26.8 26.8 8 50 8Z"
              fill="url(#moonGoldGradient)"
              stroke="#6B4B18"
              strokeWidth="2.5"
            />
            {/* Inner moon texture highlight */}
            <path
              d="M48 14C56 14 63 17 68 22C58 26 50 36 50 50C50 64 58 74 68 78C63 83 56 86 48 86C29 86 14 70 14 50C14 30 29 14 48 14Z"
              fill="url(#moonInnerHighlight)"
              opacity="0.35"
            />
            <defs>
              <linearGradient id="moonGoldGradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFF2A3" />
                <stop offset="45%" stopColor="#E5BA5A" />
                <stop offset="85%" stopColor="#C9933B" />
                <stop offset="100%" stopColor="#9E6E24" />
              </linearGradient>
              <linearGradient id="moonInnerHighlight" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#E5BA5A" />
              </linearGradient>
            </defs>
          </svg>

          {/* Sparkles inside moon curve */}
          <span className="absolute top-1/2 left-[58%] -translate-y-1/2 text-[#FFF5BA] text-xs font-bold animate-pulse">
            ✦
          </span>
          <span className="absolute top-[35%] left-[62%] text-[#F4D068] text-[9px]">
            ●
          </span>
          <span className="absolute bottom-[35%] left-[60%] text-[#F4D068] text-[9px]">
            ●
          </span>
        </div>

        {/* Bottom 8-point gold star */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center justify-center">
          <svg className="w-9 h-9 text-[#F4D068] drop-shadow-[0_0_8px_rgba(244,208,104,0.7)]" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0L14 9L23 7L16 12L23 17L14 15L12 24L10 15L1 17L8 12L1 7L10 9Z" stroke="#7A561E" strokeWidth="0.8" />
          </svg>
        </div>

        {/* Bottom-Left 4-point Star */}
        <div className="absolute bottom-10 left-8 text-[#F4D068] text-base drop-shadow-[0_0_5px_rgba(244,208,104,0.5)]">
          ✦
        </div>

        {/* Bottom-Right 4-point Star */}
        <div className="absolute bottom-10 right-8 text-[#F4D068] text-base drop-shadow-[0_0_5px_rgba(244,208,104,0.5)]">
          ★
        </div>
      </div>

      {/* Antique Gold Plaque Banner below moon & stars */}
      <div className="-mt-2 relative z-30 flex items-center justify-center">
        {/* Ribbon Left Tip */}
        <div className="w-4 h-7 bg-[#A6782B] border-2 border-[#543D1A] border-r-0 transform skew-y-6 shadow-sm" />

        {/* Ribbon Center Body */}
        <div className="px-5 py-1.5 bg-gradient-to-r from-[#DCA446] via-[#F4CF68] to-[#DCA446] border-2 border-[#543D1A] rounded-md shadow-md flex items-center justify-center">
          <span className="font-extrabold text-[#38250C] text-xs sm:text-sm tracking-wide whitespace-nowrap drop-shadow-[0_1px_0_rgba(255,255,255,0.4)]">
            {title}
          </span>
        </div>

        {/* Ribbon Right Tip */}
        <div className="w-4 h-7 bg-[#A6782B] border-2 border-[#543D1A] border-l-0 transform -skew-y-6 shadow-sm" />
      </div>
    </div>
  );
};
