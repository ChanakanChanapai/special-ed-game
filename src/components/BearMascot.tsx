import React from 'react';

export type BearExpression = 'normal' | 'happy' | 'encourage';

interface BearMascotProps {
  expression?: BearExpression;
  size?: number;
  className?: string;
  speech?: string;
}

export const BearMascot: React.FC<BearMascotProps> = ({
  expression = 'normal',
  size = 48,
  className = '',
  speech
}) => {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="ลูกหมี"
        className="shrink-0"
      >
        {/* Ears */}
        <circle cx="24" cy="28" r="14" fill="#27272A" />
        <circle cx="76" cy="28" r="14" fill="#27272A" />
        <circle cx="24" cy="28" r="7" fill="#E4E4E7" />
        <circle cx="76" cy="28" r="7" fill="#E4E4E7" />

        {/* Head Base */}
        <circle cx="50" cy="56" r="38" fill="#18181B" />

        {/* Muzzle */}
        <ellipse cx="50" cy="65" rx="19" ry="15" fill="#FAFAFA" />

        {/* Nose */}
        <ellipse cx="50" cy="59" rx="6" ry="4.5" fill="#18181B" />

        {/* Mouth depending on expression */}
        {expression === 'happy' ? (
          <path
            d="M44 67 Q50 75 56 67"
            stroke="#18181B"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="#F4F4F5"
          />
        ) : expression === 'encourage' ? (
          <path
            d="M45 68 Q50 73 55 68"
            stroke="#18181B"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M46 67 Q50 71 54 67"
            stroke="#18181B"
            strokeWidth="2"
            strokeLinecap="round"
          />
        )}

        {/* Eyes depending on expression */}
        {expression === 'happy' ? (
          <>
            <path
              d="M34 48 Q40 42 46 48"
              stroke="#FAFAFA"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M54 48 Q60 42 66 48"
              stroke="#FAFAFA"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <circle cx="40" cy="47" r="4.5" fill="#FAFAFA" />
            <circle cx="60" cy="47" r="4.5" fill="#FAFAFA" />
            <circle cx="41.5" cy="45.5" r="1.5" fill="#18181B" />
            <circle cx="61.5" cy="45.5" r="1.5" fill="#18181B" />
          </>
        )}
      </svg>

      {speech && (
        <div className="relative bg-zinc-900 text-white text-xs px-3 py-1.5 rounded-lg border border-zinc-700 max-w-xs">
          <span>{speech}</span>
        </div>
      )}
    </div>
  );
};
