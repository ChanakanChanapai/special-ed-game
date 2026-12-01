import React from 'react';

/**
 * StorybookMagicBackground
 * Cozy Botanical Forest-Green Desk Mat with soft warm overhead lighting
 * and subtle botanical silhouettes, matching the Field Journal aesthetic.
 */
export const StorybookMagicBackground: React.FC = () => {
  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none select-none z-0">
      {/* 1. Deep Forest-Sage Desk Surface */}
      <div
        className="absolute inset-0 w-full h-full"
        style={{
          background:
            'radial-gradient(ellipse at 50% 42%, #294538 0%, #1C3127 52%, #111F19 100%)',
        }}
      />

      {/* 2. Soft Warm Desk-Lamp Glow in the Center */}
      <div
        className="absolute inset-0 w-full h-full opacity-55"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(248, 230, 185, 0.16) 0%, rgba(24, 42, 34, 0) 58%, rgba(8, 16, 12, 0.72) 100%)',
        }}
      />

      {/* 3. Subtle Botanical Corner Leaves (SVG) */}
      <svg
        className="absolute inset-0 w-full h-full opacity-25"
        viewBox="0 0 1920 1080"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Top-Left Botanical Sprig */}
        <g transform="translate(60, 80) rotate(-15)" fill="none" stroke="#8EB395" strokeWidth="2.5">
          <path d="M0,0 Q60,70 110,170" />
          <path d="M28,36 Q65,20 75,50 Q45,55 28,36 Z" fill="#5A7D62" />
          <path d="M55,75 Q20,85 30,115 Q60,100 55,75 Z" fill="#5A7D62" />
          <path d="M80,115 Q120,100 125,132 Q95,135 80,115 Z" fill="#5A7D62" />
        </g>

        {/* Bottom-Left Botanical Sprig */}
        <g transform="translate(80, 960) rotate(25)" fill="none" stroke="#8EB395" strokeWidth="2.5">
          <path d="M0,0 Q70,-60 140,-120" />
          <path d="M35,-30 Q20,-70 52,-70 Q58,-40 35,-30 Z" fill="#5A7D62" />
          <path d="M72,-62 Q105,-55 95,-25 Q68,-35 72,-62 Z" fill="#5A7D62" />
        </g>

        {/* Top-Right Botanical Sprig */}
        <g transform="translate(1840, 120) rotate(145)" fill="none" stroke="#8EB395" strokeWidth="2.5">
          <path d="M0,0 Q60,70 120,150" />
          <path d="M32,40 Q70,22 76,55 Q48,60 32,40 Z" fill="#5A7D62" />
          <path d="M68,85 Q30,98 42,126 Q72,110 68,85 Z" fill="#5A7D62" />
        </g>

        {/* Bottom-Right Botanical Sprig */}
        <g transform="translate(1840, 960) rotate(-140)" fill="none" stroke="#8EB395" strokeWidth="2.5">
          <path d="M0,0 Q60,65 110,140" />
          <path d="M35,38 Q70,25 75,52 Q48,58 35,38 Z" fill="#5A7D62" />
        </g>
      </svg>
    </div>
  );
};
