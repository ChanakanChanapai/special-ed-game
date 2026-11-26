import React from 'react';

export type CharacterMood = 'neutral' | 'happy' | 'celebrating' | 'thinking' | 'encouraging';

interface CharacterProps {
  gender: 'boy' | 'girl';
  mood?: CharacterMood;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  speechBubble?: string;
  animate?: boolean;
}

export const Character: React.FC<CharacterProps> = ({
  gender,
  mood = 'neutral',
  size = 'md',
  className = '',
  speechBubble,
  animate = true
}) => {
  const sizeMap = {
    sm: 'w-12 h-12',
    md: 'w-20 h-20',
    lg: 'w-32 h-32',
    xl: 'w-44 h-44'
  };

  const name = gender === 'boy' ? 'น้องตะวัน' : 'น้องฟ้าใส';

  // Boy Character (Tawan) SVG
  const renderBoy = () => (
    <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-sm" aria-label={name}>
      {/* Background Soft Glow */}
      <circle cx="60" cy="60" r="54" fill="#E0F2FE" />
      {/* Ears */}
      <circle cx="28" cy="60" r="8" fill="#FCD34D" />
      <circle cx="92" cy="60" r="8" fill="#FCD34D" />
      <circle cx="28" cy="60" r="5" fill="#F59E0B" opacity="0.4" />
      <circle cx="92" cy="60" r="5" fill="#F59E0B" opacity="0.4" />
      {/* Hair Behind */}
      <path d="M26 50 C26 24, 94 24, 94 50 Z" fill="#3B2314" />
      {/* Face */}
      <circle cx="60" cy="62" r="34" fill="#FED7AA" />
      {/* Cheeks */}
      <circle cx="42" cy="72" r="5" fill="#FDA4AF" opacity="0.6" />
      <circle cx="78" cy="72" r="5" fill="#FDA4AF" opacity="0.6" />
      {/* Front Hair Bangs */}
      <path d="M28 50 C36 40, 52 46, 60 42 C68 46, 84 40, 92 50 C86 32, 60 26, 28 50 Z" fill="#3B2314" />
      <path d="M46 36 C52 28, 68 28, 74 36 Z" fill="#3B2314" />
      {/* Eyes */}
      {mood === 'happy' || mood === 'celebrating' ? (
        <>
          <path d="M42 60 Q48 54 54 60" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M66 60 Q72 54 78 60" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </>
      ) : mood === 'thinking' ? (
        <>
          <ellipse cx="48" cy="58" rx="4" ry="4" fill="#1E293B" />
          <ellipse cx="72" cy="56" rx="4" ry="4" fill="#1E293B" />
          <circle cx="49" cy="56" r="1.5" fill="#FFFFFF" />
          <circle cx="73" cy="54" r="1.5" fill="#FFFFFF" />
        </>
      ) : (
        <>
          <ellipse cx="48" cy="60" rx="4" ry="5" fill="#1E293B" />
          <ellipse cx="72" cy="60" rx="4" ry="5" fill="#1E293B" />
          <circle cx="49" cy="58" r="1.5" fill="#FFFFFF" />
          <circle cx="73" cy="58" r="1.5" fill="#FFFFFF" />
        </>
      )}
      {/* Eyebrows */}
      {mood === 'thinking' ? (
        <>
          <path d="M44 51 Q48 49 52 52" stroke="#3B2314" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M68 52 Q72 49 76 50" stroke="#3B2314" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </>
      ) : mood === 'encouraging' ? (
        <>
          <path d="M44 50 Q48 47 52 50" stroke="#3B2314" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M68 50 Q72 47 76 50" stroke="#3B2314" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <path d="M44 51 Q48 48 52 51" stroke="#3B2314" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M68 51 Q72 48 76 51" stroke="#3B2314" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </>
      )}
      {/* Nose */}
      <circle cx="60" cy="66" r="2" fill="#F97316" opacity="0.6" />
      {/* Mouth */}
      {mood === 'celebrating' || mood === 'happy' ? (
        <path d="M48 72 Q60 84 72 72 Q60 88 48 72" fill="#E11D48" stroke="#BE123C" strokeWidth="1" strokeLinejoin="round" />
      ) : mood === 'encouraging' ? (
        <path d="M50 72 Q60 80 70 72" stroke="#EA580C" strokeWidth="3" strokeLinecap="round" fill="none" />
      ) : mood === 'thinking' ? (
        <ellipse cx="60" cy="74" rx="4" ry="3" fill="#EA580C" />
      ) : (
        <path d="M52 72 Q60 78 68 72" stroke="#EA580C" strokeWidth="3" strokeLinecap="round" fill="none" />
      )}
      {/* Shirt Collar */}
      <path d="M42 94 L60 88 L78 94 L74 112 L46 112 Z" fill="#0284C7" />
      <polygon points="54,88 60,94 66,88" fill="#FFFFFF" />
    </svg>
  );

  // Girl Character (Fahsai) SVG
  const renderGirl = () => (
    <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-sm" aria-label={name}>
      {/* Background Soft Glow */}
      <circle cx="60" cy="60" r="54" fill="#FEF3C7" />
      {/* Hair Behind / Twintails */}
      <circle cx="24" cy="56" r="14" fill="#451A03" />
      <circle cx="96" cy="56" r="14" fill="#451A03" />
      <circle cx="26" cy="62" r="5" fill="#F43F5E" />
      <circle cx="94" cy="62" r="5" fill="#F43F5E" />
      {/* Ears */}
      <circle cx="28" cy="62" r="7" fill="#FCD34D" />
      <circle cx="92" cy="62" r="7" fill="#FCD34D" />
      {/* Face */}
      <circle cx="60" cy="62" r="33" fill="#FED7AA" />
      {/* Cheeks */}
      <circle cx="42" cy="72" r="5.5" fill="#FDA4AF" opacity="0.7" />
      <circle cx="78" cy="72" r="5.5" fill="#FDA4AF" opacity="0.7" />
      {/* Hair Bangs & Top Hair */}
      <path d="M28 50 C34 32, 86 32, 92 50 C86 42, 74 44, 60 42 C46 44, 34 42, 28 50 Z" fill="#451A03" />
      <path d="M34 48 C42 42, 50 44, 56 48 Z" fill="#451A03" />
      <path d="M64 48 C70 44, 78 42, 86 48 Z" fill="#451A03" />
      {/* Hair Bow */}
      <circle cx="60" cy="32" r="4" fill="#059669" />
      <path d="M56 32 Q50 26 44 32 Q50 38 56 32" fill="#10B981" />
      <path d="M64 32 Q70 26 76 32 Q70 38 64 32" fill="#10B981" />
      {/* Eyes */}
      {mood === 'happy' || mood === 'celebrating' ? (
        <>
          <path d="M42 60 Q48 53 54 60" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M66 60 Q72 53 78 60" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </>
      ) : mood === 'thinking' ? (
        <>
          <ellipse cx="48" cy="58" rx="4" ry="4" fill="#1E293B" />
          <ellipse cx="72" cy="56" rx="4" ry="4" fill="#1E293B" />
          <circle cx="49" cy="56" r="1.5" fill="#FFFFFF" />
          <circle cx="73" cy="54" r="1.5" fill="#FFFFFF" />
        </>
      ) : (
        <>
          <ellipse cx="48" cy="60" rx="4" ry="5" fill="#1E293B" />
          <ellipse cx="72" cy="60" rx="4" ry="5" fill="#1E293B" />
          <circle cx="49" cy="58" r="1.5" fill="#FFFFFF" />
          <circle cx="73" cy="58" r="1.5" fill="#FFFFFF" />
        </>
      )}
      {/* Eyebrows */}
      <path d="M44 51 Q48 48 52 51" stroke="#451A03" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <path d="M68 51 Q72 48 76 51" stroke="#451A03" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      {/* Nose */}
      <circle cx="60" cy="66" r="2" fill="#F97316" opacity="0.6" />
      {/* Mouth */}
      {mood === 'celebrating' || mood === 'happy' ? (
        <path d="M48 72 Q60 84 72 72 Q60 88 48 72" fill="#E11D48" stroke="#BE123C" strokeWidth="1" strokeLinejoin="round" />
      ) : mood === 'encouraging' ? (
        <path d="M50 72 Q60 80 70 72" stroke="#E11D48" strokeWidth="3" strokeLinecap="round" fill="none" />
      ) : mood === 'thinking' ? (
        <ellipse cx="60" cy="74" rx="4" ry="3" fill="#E11D48" />
      ) : (
        <path d="M52 72 Q60 78 68 72" stroke="#E11D48" strokeWidth="3" strokeLinecap="round" fill="none" />
      )}
      {/* Collar */}
      <path d="M42 94 L60 88 L78 94 L74 112 L46 112 Z" fill="#0D9488" />
      <polygon points="54,88 60,94 66,88" fill="#CCFBF1" />
    </svg>
  );

  return (
    <div className={`relative inline-flex items-center gap-3 ${className}`}>
      <div
        className={`${sizeMap[size]} transition-transform duration-300 ${
          animate && (mood === 'celebrating' || mood === 'happy') ? 'scale-105' : ''
        }`}
      >
        {gender === 'boy' ? renderBoy() : renderGirl()}
      </div>

      {speechBubble && (
        <div className="relative bg-white border-2 border-zinc-800 text-zinc-900 text-sm px-3.5 py-2 rounded-2xl shadow-sm max-w-xs animate-fade-in">
          <div className="text-xs font-bold text-zinc-900 mb-0.5">{name}</div>
          <div>{speechBubble}</div>
          {/* Speech bubble beak */}
          <div className="absolute top-1/2 -left-2 -translate-y-1/2 w-0 h-0 border-t-8 border-t-transparent border-b-8 border-b-transparent border-r-8 border-r-zinc-800" />
          <div className="absolute top-1/2 -left-1.5 -translate-y-1/2 w-0 h-0 border-t-7 border-t-transparent border-b-7 border-b-transparent border-r-7 border-r-white" />
        </div>
      )}
    </div>
  );
};
