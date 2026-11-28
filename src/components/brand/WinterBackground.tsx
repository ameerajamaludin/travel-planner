import React from 'react';

interface WinterBackgroundProps {
  children?: React.ReactNode;
  overlayOpacity?: number;
  className?: string;
}

export const WinterBackground: React.FC<WinterBackgroundProps> = ({
  children,
  overlayOpacity = 0.85,
  className = '',
}) => {
  return (
    <div className={`relative min-h-screen w-full bg-[#FFF9F0] text-[#29243D] ${className}`}>
      {/* Decorative SVG Winter Sky Gradient & Snowy Peaks Background Layer */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
        <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 1440 900" fill="none">
          <defs>
            <linearGradient id="skyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#C5E7FF" stopOpacity="0.4" />
              <stop offset="50%" stopColor="#E6DFFF" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#FFF9F0" stopOpacity="1" />
            </linearGradient>
            <linearGradient id="snowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#F5F1FF" stopOpacity="0.9" />
            </linearGradient>
          </defs>
          <rect width="1440" height="900" fill="url(#skyGrad)" />
          {/* Subtle Snowy Hills Silhouette */}
          <path d="M0 650 Q 360 550 720 620 T 1440 580 V 900 H 0 Z" fill="url(#snowGrad)" />
          <path d="M0 720 Q 480 640 960 700 T 1440 680 V 900 H 0 Z" fill="#FFF9F0" opacity="0.95" />
          {/* Subtle decorative snowflakes */}
          <circle cx="200" cy="150" r="3" fill="#FFFFFF" opacity="0.8" />
          <circle cx="500" cy="100" r="4" fill="#FFFFFF" opacity="0.6" />
          <circle cx="850" cy="220" r="3" fill="#FFFFFF" opacity="0.7" />
          <circle cx="1200" cy="130" r="5" fill="#FFFFFF" opacity="0.5" />
        </svg>
      </div>

      {/* Content wrapper */}
      <div className="relative z-10">{children}</div>
    </div>
  );
};
