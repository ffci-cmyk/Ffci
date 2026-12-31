import React from 'react';
import { Play } from 'lucide-react';

interface EditorialPlateProps {
  label: string;
  caption?: string;
  tone?: 'dark' | 'light' | 'charcoal' | 'stone';
  aspect?: 'hero' | 'landscape' | 'portrait' | 'square' | 'wide';
  isVideo?: boolean;
  index?: string;
  className?: string;
  compact?: boolean;
}

const ASPECT_CLASSES: Record<NonNullable<EditorialPlateProps['aspect']>, string> = {
  hero: 'aspect-[16/9] md:aspect-[21/9]',
  landscape: 'aspect-[16/10]',
  portrait: 'aspect-[3/4]',
  square: 'aspect-square',
  wide: 'aspect-[16/7]',
};

const TONE_STYLES: Record<
  NonNullable<EditorialPlateProps['tone']>,
  { bg: string; fg: string; muted: string; curve: string; grid: string }
> = {
  dark: {
    bg: 'bg-[#0B0B0B]',
    fg: 'text-white',
    muted: 'text-neutral-300',
    curve: '#B08D57',
    grid: 'rgba(255,255,255,0.08)',
  },
  charcoal: {
    bg: 'bg-[#1D1D1B]',
    fg: 'text-white',
    muted: 'text-neutral-300',
    curve: '#C6A36D',
    grid: 'rgba(255,255,255,0.09)',
  },
  light: {
    bg: 'bg-[#F2F1EE]',
    fg: 'text-[#0A0A0A]',
    muted: 'text-[#525252]',
    curve: '#8F6F3D',
    grid: 'rgba(10,10,10,0.07)',
  },
  stone: {
    bg: 'bg-[#E7E5E0]',
    fg: 'text-[#0A0A0A]',
    muted: 'text-[#474747]',
    curve: '#8F6F3D',
    grid: 'rgba(10,10,10,0.09)',
  },
};

export function EditorialPlate({
  label,
  caption,
  tone = 'light',
  aspect = 'landscape',
  isVideo = false,
  index,
  className = '',
  compact = false,
}: EditorialPlateProps) {
  const styles = TONE_STYLES[tone];

  return (
    <div
      className={`relative overflow-hidden ${styles.bg} ${ASPECT_CLASSES[aspect]} ${className}`}
      role="img"
      aria-label={caption ? `${label} — ${caption}` : label}
    >
      {/* Subtle architectural editorial hairlines */}
      <svg
        viewBox="0 0 800 500"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <line x1="0" y1="125" x2="800" y2="125" stroke={styles.grid} strokeWidth="0.75" />
        <line x1="0" y1="375" x2="800" y2="375" stroke={styles.grid} strokeWidth="0.75" />
        <line x1="200" y1="0" x2="200" y2="500" stroke={styles.grid} strokeWidth="0.75" />
        <line x1="600" y1="0" x2="600" y2="500" stroke={styles.grid} strokeWidth="0.75" />
        <path
          d="M-40 465 C 210 430, 315 118, 840 42"
          stroke={styles.curve}
          strokeWidth="1.5"
          strokeOpacity="0.65"
          fill="none"
        />
        <path
          d="M30 492 C 295 445, 420 185, 830 112"
          stroke={styles.curve}
          strokeWidth="0.9"
          strokeOpacity="0.3"
          fill="none"
        />
        <circle
          cx="400"
          cy="250"
          r="138"
          stroke={styles.grid}
          strokeWidth="0.85"
          fill="none"
        />
      </svg>

      {/* Content */}
      <div
        className={`relative z-10 flex flex-col justify-between h-full ${
          compact ? 'p-4' : 'p-6 md:p-8'
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          {index ? (
            <span className={`text-xs font-medium tracking-[0.14em] tabular-nums ${styles.muted}`}>
              Plate {index}
            </span>
          ) : (
            <span className={`text-xs font-medium tracking-[0.12em] ${styles.muted}`}>
              FFCI Visual Placeholder
            </span>
          )}
          {isVideo && (
            <span
              className={`inline-flex items-center justify-center w-9 h-9 border ${
                tone === 'dark' || tone === 'charcoal'
                  ? 'border-white/40 text-white'
                  : 'border-black/25 text-black'
              }`}
              aria-hidden="true"
            >
              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
            </span>
          )}
        </div>

        <div className="max-w-md">
          <p className={`font-editorial text-lg md:text-xl leading-snug ${styles.fg}`}>
            {label}
          </p>
          {caption && !compact && (
            <p className={`mt-1.5 text-xs leading-relaxed ${styles.muted}`}>{caption}</p>
          )}
        </div>
      </div>
    </div>
  );
}
