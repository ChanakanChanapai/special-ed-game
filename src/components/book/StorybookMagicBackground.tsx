import React from 'react';

/**
 * StorybookMagicBackground
 * Pure 2D Handcrafted Vector Illustration of the Dreamy Celestial Storybook Frame
 * Matches the artwork in the user's reference mockup (Baroque cloud borders, golden stars & orbit rings)
 * Pure 2D SVG & CSS - No external bitmap images.
 */
export const StorybookMagicBackground: React.FC = () => {
  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none select-none z-0">
      {/* 1. Deep Cosmic Sky Radial & Linear Gradients */}
      <div
        className="absolute inset-0 w-full h-full"
        style={{
          background: 'radial-gradient(ellipse at 50% 50%, #251F47 0%, #171536 45%, #0B0C1E 100%)'
        }}
      />

      {/* 2. Soft Ambient Vignette for Atmospheric Depth */}
      <div
        className="absolute inset-0 w-full h-full opacity-60"
        style={{
          background: 'radial-gradient(circle at 50% 50%, transparent 60%, rgba(5, 5, 15, 0.75) 100%)'
        }}
      />

      {/* 3. 2D Pure Vector Canvas (Scales cleanly to any screen size) */}
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 1920 1080"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Gold Metallics */}
          <linearGradient id="magicGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF3B8" />
            <stop offset="35%" stopColor="#F5D273" />
            <stop offset="70%" stopColor="#D4A247" />
            <stop offset="100%" stopColor="#8C6219" />
          </linearGradient>

          <linearGradient id="goldTrim" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFEAA7" />
            <stop offset="50%" stopColor="#E5B744" />
            <stop offset="100%" stopColor="#9E6E1D" />
          </linearGradient>

          {/* Cloud Tiers */}
          <linearGradient id="cloudTierCream" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFF9EE" />
            <stop offset="30%" stopColor="#F7EBD2" />
            <stop offset="70%" stopColor="#E5CEAA" />
            <stop offset="100%" stopColor="#CCA87E" />
          </linearGradient>

          <linearGradient id="cloudTierLavender" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8878AB" />
            <stop offset="50%" stopColor="#5E4F80" />
            <stop offset="100%" stopColor="#3C3157" />
          </linearGradient>

          <linearGradient id="cloudTierDark" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#433763" />
            <stop offset="60%" stopColor="#2A2242" />
            <stop offset="100%" stopColor="#171329" />
          </linearGradient>

          {/* Soft Glow Filter */}
          <filter id="softGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>

          <filter id="intenseGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur1" />
            <feGaussianBlur in="SourceGraphic" stdDeviation="14" result="blur2" />
            <feMerge>
              <feMergeNode in="blur2" />
              <feMergeNode in="blur1" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Reusable 4-Point Diamond Sparkle Star */}
          <g id="star4Point">
            <path
              d="M 0,-24 Q 0,-2 22,0 Q 0,2 0,24 Q 0,2 -22,0 Q 0,-2 0,-24 Z"
              fill="url(#magicGold)"
            />
            <circle cx="0" cy="0" r="3.5" fill="#FFFFFF" />
          </g>

          {/* Reusable 5-Point Storybook Star */}
          <polygon
            id="star5Point"
            points="0,-16 4.7,-4.8 16,-4.8 7.3,2.4 10.6,14 0,7.2 -10.6,14 -7.3,2.4 -16,-4.8 -4.7,-4.8"
            fill="url(#magicGold)"
            stroke="#5E4225"
            strokeWidth="0.8"
          />

          {/* Celestial Orbit Ring & Little Planet */}
          <g id="celestialOrbit">
            <ellipse
              cx="0"
              cy="0"
              rx="46"
              ry="18"
              fill="none"
              stroke="url(#magicGold)"
              strokeWidth="1.6"
              strokeDasharray="140 10"
              transform="rotate(-25)"
            />
            <circle cx="34" cy="-14" r="3" fill="#FFF3B8" />
          </g>
        </defs>

        {/* ============================================================ */}
        {/* 1. BACKGROUND CONSTELLATION MESH & TINY GLIMMER STARS */}
        {/* ============================================================ */}
        <g opacity="0.65" className="animate-pulse" style={{ animationDuration: '4s' }}>
          {/* Constellation Lines */}
          <polyline
            points="220,180 310,220 380,160 490,230"
            fill="none"
            stroke="#D4A247"
            strokeWidth="0.8"
            strokeDasharray="4 4"
            opacity="0.4"
          />
          <polyline
            points="1450,210 1560,170 1680,240 1780,190"
            fill="none"
            stroke="#D4A247"
            strokeWidth="0.8"
            strokeDasharray="4 4"
            opacity="0.4"
          />
          <polyline
            points="180,820 290,780 390,850"
            fill="none"
            stroke="#D4A247"
            strokeWidth="0.8"
            strokeDasharray="4 4"
            opacity="0.35"
          />
          <polyline
            points="1520,840 1640,800 1740,870"
            fill="none"
            stroke="#D4A247"
            strokeWidth="0.8"
            strokeDasharray="4 4"
            opacity="0.35"
          />

          {/* Micro Stardust Specks */}
          {[
            [150, 240, 1.8], [260, 140, 2.2], [340, 280, 1.5], [420, 120, 2.5],
            [180, 480, 2.0], [220, 680, 1.8], [300, 880, 2.2],
            [1500, 120, 2.2], [1620, 290, 1.6], [1720, 150, 2.4], [1820, 320, 1.8],
            [1750, 520, 2.0], [1680, 720, 2.2], [1600, 890, 1.7],
            [750, 120, 1.5], [1180, 130, 1.6], [820, 960, 2.0], [1100, 970, 1.8]
          ].map(([x, y, r], i) => (
            <circle key={`dust-${i}`} cx={x} cy={y} r={r} fill="#FFEAA7" opacity="0.75" />
          ))}
        </g>

        {/* ============================================================ */}
        {/* 2. TIER 1 (DEEPEST LAYER): DARK SILHOUETTE CLOUDS (TOP & BOTTOM) */}
        {/* ============================================================ */}
        {/* Top Dark Clouds */}
        <path
          d="M 0,0 L 1920,0 L 1920,130 
             C 1840,160 1760,110 1680,145 
             C 1580,190 1480,130 1380,160 
             C 1260,195 1160,140 1060,155 
             C 960,140 860,195 740,160 
             C 640,130 540,190 440,145 
             C 360,110 280,160 200,130 
             C 120,105 50,140 0,110 Z"
          fill="url(#cloudTierDark)"
          opacity="0.85"
        />

        {/* Bottom Dark Clouds */}
        <path
          d="M 0,1080 L 1920,1080 L 1920,930 
             C 1820,900 1740,960 1640,920 
             C 1520,870 1420,940 1300,900 
             C 1180,860 1080,920 960,890 
             C 840,920 740,860 620,900 
             C 500,940 400,870 280,920 
             C 180,960 100,900 0,930 Z"
          fill="url(#cloudTierDark)"
          opacity="0.85"
        />

        {/* Left & Right Corner Deep Pillars */}
        <path
          d="M 0,0 L 260,0 C 220,180 280,320 200,480 C 130,620 220,780 180,940 L 0,1080 Z"
          fill="url(#cloudTierDark)"
          opacity="0.6"
        />
        <path
          d="M 1920,0 L 1660,0 C 1700,180 1640,320 1720,480 C 1790,620 1700,780 1740,940 L 1920,1080 Z"
          fill="url(#cloudTierDark)"
          opacity="0.6"
        />

        {/* ============================================================ */}
        {/* 3. TIER 2 (MID LAYER): LAVENDER / MAUVE BILLOWY PUFFS */}
        {/* ============================================================ */}
        {/* Top Mid Clouds with Golden Filigree Trim */}
        <g>
          <path
            d="M 0,0 L 1920,0 L 1920,85 
               C 1860,115 1800,80 1740,110 
               C 1650,150 1570,95 1490,125 
               C 1390,160 1310,110 1220,135 
               C 1120,165 1040,120 960,120 
               C 880,120 800,165 700,135 
               C 610,110 530,160 430,125 
               C 350,95 270,150 180,110 
               C 120,80 60,115 0,85 Z"
            fill="url(#cloudTierLavender)"
            stroke="url(#magicGold)"
            strokeWidth="1.8"
            opacity="0.92"
          />
        </g>

        {/* Bottom Mid Clouds with Golden Trim */}
        <g>
          <path
            d="M 0,1080 L 1920,1080 L 1920,965 
               C 1840,935 1770,985 1690,950 
               C 1590,910 1510,965 1410,935 
               C 1300,900 1220,950 1120,925 
               C 1020,895 950,940 860,915 
               C 770,940 700,895 600,925 
               C 500,950 420,900 310,935 
               C 210,965 130,910 0,965 Z"
            fill="url(#cloudTierLavender)"
            stroke="url(#magicGold)"
            strokeWidth="1.8"
            opacity="0.92"
          />
        </g>

        {/* ============================================================ */}
        {/* 4. TIER 3 (FOREGROUND LAYER): CREAM / PALE GOLD CLOUDS */}
        {/* ============================================================ */}
        {/* Top-Left Grand Fluffy Cloud Cluster */}
        <g filter="url(#softGlow)">
          <path
            d="M 0,0 L 420,0 
               C 420,45 390,80 340,95 
               C 355,135 320,175 270,185 
               C 255,225 205,245 155,235 
               C 125,265 65,270 20,240 
               L 0,240 Z"
            fill="url(#cloudTierCream)"
            stroke="url(#magicGold)"
            strokeWidth="2.4"
          />
          {/* Inner cloud lining detail */}
          <path
            d="M 20,60 C 80,75 140,50 180,85 C 220,120 190,170 250,180"
            fill="none"
            stroke="#9E6E1D"
            strokeWidth="1.2"
            opacity="0.5"
          />
        </g>

        {/* Top-Right Grand Fluffy Cloud Cluster */}
        <g filter="url(#softGlow)">
          <path
            d="M 1920,0 L 1500,0 
               C 1500,45 1530,80 1580,95 
               C 1565,135 1600,175 1650,185 
               C 1665,225 1715,245 1765,235 
               C 1795,265 1855,270 1900,240 
               L 1920,240 Z"
            fill="url(#cloudTierCream)"
            stroke="url(#magicGold)"
            strokeWidth="2.4"
          />
          <path
            d="M 1900,60 C 1840,75 1780,50 1740,85 C 1700,120 1730,170 1670,180"
            fill="none"
            stroke="#9E6E1D"
            strokeWidth="1.2"
            opacity="0.5"
          />
        </g>

        {/* Bottom Lush Cream Cloud Stage (Lining the entire bottom) */}
        <g filter="url(#softGlow)">
          <path
            d="M -20,1080 L 1940,1080 L 1940,1015 
               C 1880,985 1830,1030 1770,1005 
               C 1700,970 1640,1015 1570,990 
               C 1490,960 1430,1000 1350,975 
               C 1270,950 1210,990 1130,970 
               C 1050,950 1000,980 960,975 
               C 920,980 870,950 790,970 
               C 710,990 650,950 570,975 
               C 490,1000 430,960 350,990 
               C 280,1015 220,970 150,1005 
               C 90,1030 40,985 -20,1015 Z"
            fill="url(#cloudTierCream)"
            stroke="url(#magicGold)"
            strokeWidth="2.5"
          />
          {/* Decorative scroll accents along the bottom clouds */}
          <path
            d="M 280,1030 C 340,1000 420,1025 480,995 M 820,1010 C 890,985 960,1000 1030,985 M 1440,1025 C 1500,995 1580,1020 1640,995"
            fill="none"
            stroke="#9E6E1D"
            strokeWidth="1.4"
            opacity="0.45"
          />
        </g>

        {/* ============================================================ */}
        {/* 5. BAROQUE ROCOCO ROYAL ORNAMENTS (TOP & BOTTOM CENTERS) */}
        {/* ============================================================ */}
        {/* Top Center Baroque Crest */}
        <g transform="translate(960, 48)" filter="url(#softGlow)">
          {/* Central Cartouche Plaque */}
          <ellipse cx="0" cy="0" rx="34" ry="18" fill="url(#magicGold)" stroke="#5E4225" strokeWidth="1.5" />
          <ellipse cx="0" cy="0" rx="26" ry="12" fill="#241B3D" stroke="#FFEAA7" strokeWidth="1" />
          <circle cx="0" cy="0" r="4.5" fill="url(#magicGold)" />

          {/* Symmetrical Rococo Scrollwork Left */}
          <path
            d="M -26,-2 C -45,-18 -75,-16 -95,-4 C -115,8 -135,-2 -155,-18 
               C -140,-26 -115,-28 -95,-18 C -75,-26 -50,-24 -32,-10 Z"
            fill="url(#magicGold)"
            stroke="#5E4225"
            strokeWidth="1.2"
          />
          <circle cx="-160" cy="-20" r="3.5" fill="#FFF3B8" />
          <circle cx="-100" cy="-6" r="2.5" fill="#FFEAA7" />

          {/* Symmetrical Rococo Scrollwork Right */}
          <path
            d="M 26,-2 C 45,-18 75,-16 95,-4 C 115,8 135,-2 155,-18 
               C 140,-26 115,-28 95,-18 C 75,-26 50,-24 32,-10 Z"
            fill="url(#magicGold)"
            stroke="#5E4225"
            strokeWidth="1.2"
          />
          <circle cx="160" cy="-20" r="3.5" fill="#FFF3B8" />
          <circle cx="100" cy="-6" r="2.5" fill="#FFEAA7" />

          {/* Crown Peak */}
          <path
            d="M -12,-16 L 0,-28 L 12,-16 Q 0,-20 -12,-16 Z"
            fill="url(#magicGold)"
            stroke="#5E4225"
            strokeWidth="1"
          />
          <circle cx="0" cy="-30" r="3" fill="#FFFFFF" />
        </g>

        {/* Bottom Center Baroque Scrollwork */}
        <g transform="translate(960, 1025)" filter="url(#softGlow)">
          <path
            d="M 0,-18 Q -28,-4 -54,-14 Q -80,-24 -105,-12 Q -75,2 -45,-4 Q -20,6 0,0 
               Q 20,6 45,-4 Q 75,2 105,-12 Q 80,-24 54,-14 Q 28,-4 0,-18 Z"
            fill="url(#magicGold)"
            stroke="#5E4225"
            strokeWidth="1.2"
          />
          <circle cx="0" cy="-9" r="4.5" fill="#FFF3B8" stroke="#5E4225" strokeWidth="1" />
        </g>

        {/* ============================================================ */}
        {/* 6. CELESTIAL ORBITS & SPARKLING GOLD STARS (STRATEGIC FRAME) */}
        {/* ============================================================ */}
        {/* Top Left Major Sparkle Cluster */}
        <g transform="translate(240, 220)" filter="url(#intenseGlow)">
          <use href="#star4Point" transform="scale(1.4)" />
        </g>
        <g transform="translate(340, 150)">
          <use href="#star5Point" transform="scale(1.2) rotate(15)" />
        </g>
        <g transform="translate(160, 310)">
          <use href="#star5Point" transform="scale(0.9) rotate(-10)" />
        </g>
        <g transform="translate(280, 290)">
          <use href="#celestialOrbit" transform="scale(1.1) rotate(10)" />
        </g>

        {/* Top Right Major Sparkle Cluster */}
        <g transform="translate(1680, 200)" filter="url(#intenseGlow)">
          <use href="#star4Point" transform="scale(1.5) rotate(45)" />
        </g>
        <g transform="translate(1560, 150)">
          <use href="#star5Point" transform="scale(1.3) rotate(-12)" />
        </g>
        <g transform="translate(1780, 280)">
          <use href="#star5Point" transform="scale(1) rotate(18)" />
        </g>
        <g transform="translate(1620, 270)">
          <use href="#celestialOrbit" transform="scale(1.2) rotate(-15)" />
        </g>

        {/* Mid-Left Celestial Sparkles */}
        <g transform="translate(120, 520)" filter="url(#intenseGlow)">
          <use href="#star4Point" transform="scale(1.1)" />
        </g>
        <g transform="translate(170, 600)">
          <use href="#star5Point" transform="scale(0.85) rotate(8)" />
        </g>

        {/* Mid-Right Celestial Sparkles */}
        <g transform="translate(1800, 500)" filter="url(#intenseGlow)">
          <use href="#star4Point" transform="scale(1.2) rotate(30)" />
        </g>
        <g transform="translate(1740, 590)">
          <use href="#star5Point" transform="scale(0.9) rotate(-15)" />
        </g>

        {/* Bottom Left Celestial Sparkles */}
        <g transform="translate(260, 830)" filter="url(#intenseGlow)">
          <use href="#star4Point" transform="scale(1.3) rotate(20)" />
        </g>
        <g transform="translate(160, 780)">
          <use href="#star5Point" transform="scale(1.1) rotate(-8)" />
        </g>
        <g transform="translate(350, 870)">
          <use href="#celestialOrbit" transform="scale(1) rotate(25)" />
        </g>

        {/* Bottom Right Celestial Sparkles */}
        <g transform="translate(1660, 820)" filter="url(#intenseGlow)">
          <use href="#star4Point" transform="scale(1.4) rotate(-25)" />
        </g>
        <g transform="translate(1760, 770)">
          <use href="#star5Point" transform="scale(1.15) rotate(14)" />
        </g>
        <g transform="translate(1560, 860)">
          <use href="#celestialOrbit" transform="scale(1.05) rotate(-20)" />
        </g>

        {/* Upper Center Gentle Star Accents */}
        <g transform="translate(720, 150)">
          <use href="#star5Point" transform="scale(0.75)" />
        </g>
        <g transform="translate(1200, 160)">
          <use href="#star5Point" transform="scale(0.75)" />
        </g>
      </svg>
    </div>
  );
};
