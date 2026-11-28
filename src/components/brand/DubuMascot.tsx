import React from 'react';

export type DubuExpression = 'welcome' | 'thinking' | 'happy' | 'exploring' | 'celebrating' | 'offline';

interface DubuMascotProps {
  expression?: DubuExpression;
  className?: string;
  size?: number;
}

export const DubuMascot: React.FC<DubuMascotProps> = ({
  expression = 'welcome',
  className = '',
  size = 64,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={`Dubu bear mascot (${expression})`}
    >
      {/* Background soft glow */}
      <circle cx="50" cy="50" r="46" fill="#F5F1FF" opacity="0.6" />

      {/* Ears */}
      <circle cx="30" cy="28" r="12" fill="#E5C6A3" />
      <circle cx="30" cy="28" r="7" fill="#F5E4D0" />
      <circle cx="70" cy="28" r="12" fill="#E5C6A3" />
      <circle cx="70" cy="28" r="7" fill="#F5E4D0" />

      {/* Bear Head */}
      <circle cx="50" cy="50" r="32" fill="#E5C6A3" />

      {/* Cheeks */}
      <ellipse cx="33" cy="54" rx="5" ry="3" fill="#FFCFE0" />
      <ellipse cx="67" cy="54" rx="5" ry="3" fill="#FFCFE0" />

      {/* Muzzle */}
      <ellipse cx="50" cy="56" rx="11" ry="8" fill="#FFF9F0" />
      <ellipse cx="50" cy="53" rx="4" ry="3" fill="#29243D" />

      {/* Mouth */}
      {expression === 'happy' || expression === 'welcome' || expression === 'celebrating' ? (
        <path d="M46 58 Q50 63 54 58" stroke="#29243D" strokeWidth="2" strokeLinecap="round" fill="none" />
      ) : expression === 'thinking' ? (
        <path d="M47 59 Q50 57 53 60" stroke="#29243D" strokeWidth="2" strokeLinecap="round" fill="none" />
      ) : expression === 'offline' ? (
        <path d="M46 60 L54 60" stroke="#29243D" strokeWidth="2" strokeLinecap="round" fill="none" />
      ) : (
        <path d="M46 58 Q50 62 54 58" stroke="#29243D" strokeWidth="2" strokeLinecap="round" fill="none" />
      )}

      {/* Eyes according to expression */}
      {expression === 'offline' ? (
        <>
          <path d="M33 46 Q37 50 41 46" stroke="#29243D" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M59 46 Q63 50 67 46" stroke="#29243D" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </>
      ) : expression === 'thinking' ? (
        <>
          <circle cx="37" cy="43" r="3.5" fill="#29243D" />
          <circle cx="63" cy="43" r="3.5" fill="#29243D" />
        </>
      ) : (
        <>
          <circle cx="37" cy="46" r="3.5" fill="#29243D" />
          <circle cx="63" cy="46" r="3.5" fill="#29243D" />
          <circle cx="38.5" cy="44.5" r="1.2" fill="#FFFFFF" />
          <circle cx="64.5" cy="44.5" r="1.2" fill="#FFFFFF" />
        </>
      )}

      {/* Purple Knitted Scarf */}
      <path
        d="M26 68 Q50 78 74 68 Q76 74 72 80 Q50 88 28 80 Z"
        fill="#7357D9"
      />
      {/* Scarf Tail */}
      <path
        d="M60 74 L68 94 L58 96 L54 77 Z"
        fill="#5E43BE"
      />
      {/* Scarf Fringe */}
      <line x1="59" y1="95" x2="59" y2="99" stroke="#E6DFFF" strokeWidth="1.5" />
      <line x1="62" y1="95" x2="62" y2="99" stroke="#E6DFFF" strokeWidth="1.5" />
      <line x1="65" y1="94" x2="65" y2="98" stroke="#E6DFFF" strokeWidth="1.5" />

      {/* Expression Accessories */}
      {expression === 'celebrating' && (
        <>
          <path d="M20 25 L24 20 L28 25 L24 30 Z" fill="#FFEB99" />
          <path d="M72 20 L76 15 L80 20 L76 25 Z" fill="#FFEB99" />
        </>
      )}
      {expression === 'exploring' && (
        <rect x="42" y="70" width="16" height="10" rx="2" fill="#FFC6B5" stroke="#29243D" strokeWidth="1.5" />
      )}
    </svg>
  );
};
