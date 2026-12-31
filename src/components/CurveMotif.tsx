import React from 'react';

interface CurveMotifProps {
  className?: string;
  strokeColor?: string;
  strokeWidth?: number;
  variant?: 'sweep' | 'arc' | 'horizon';
}

export function CurveMotif({
  className = '',
  strokeColor = '#B08D57',
  strokeWidth = 1.1,
  variant = 'sweep',
}: CurveMotifProps) {
  if (variant === 'horizon') {
    return (
      <svg
        viewBox="0 0 1200 72"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
        className={`w-full h-12 pointer-events-none select-none ${className}`}
      >
        <path
          d="M0 58 C 310 58, 490 10, 740 12 C 920 14, 1060 36, 1200 38"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeOpacity="0.45"
        />
        <path
          d="M0 64 C 340 60, 520 22, 820 26 C 980 28, 1100 46, 1200 46"
          stroke={strokeColor}
          strokeWidth={strokeWidth * 0.6}
          strokeOpacity="0.22"
        />
      </svg>
    );
  }

  if (variant === 'arc') {
    return (
      <svg
        viewBox="0 0 360 120"
        fill="none"
        aria-hidden="true"
        className={`pointer-events-none select-none ${className}`}
      >
        <path
          d="M12 108 C 98 104, 146 28, 348 16"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 600 180"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <path
        d="M8 168 C 165 152, 232 42, 592 14"
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      <path
        d="M44 172 C 202 144, 286 64, 588 38"
        stroke={strokeColor}
        strokeWidth={strokeWidth * 0.7}
        strokeLinecap="round"
        strokeOpacity="0.25"
      />
    </svg>
  );
}
