import React, { useId } from 'react';

export interface QelomaLogoProps {
  size?: number;
  animated?: boolean;
  dark?: boolean;
  variant?: 'Shift' | 'Verdict' | 'Lens' | 'Core';
  showText?: boolean;
  className?: string;
}

export const QelomaLogo: React.FC<QelomaLogoProps> = ({
  size = 36,
  animated = true,
  dark = false,
  variant = 'Shift',
  showText = false,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '_');
  const gTileId = `g-tile-${uid}`;
  const gCoreId = `g-core-${uid}`;
  const gSheenId = `g-sheen-${uid}`;
  const gRingId = `g-ring-${uid}`;
  const fSoftId = `f-soft-${uid}`;
  const fGlowId = `f-glow-${uid}`;
  const clipTileId = `clip-tile-${uid}`;

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 100 100"
        role="img"
        aria-label={`Qeloma ${variant} logo`}
        className="shrink-0 transition-all duration-300 ease-out hover:scale-110 hover:brightness-110 hover:drop-shadow-[0_0_8px_rgba(224,116,63,0.4)] cursor-pointer"
      >
        <defs>
          <linearGradient id={gTileId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={dark ? '#22303F' : '#3B5268'} />
            <stop offset="1" stopColor={dark ? '#0B1118' : '#1B2733'} />
          </linearGradient>
          <linearGradient id={gCoreId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#E0743F" />
            <stop offset="1" stopColor="#8E3A1E" />
          </linearGradient>
          <radialGradient id={gSheenId} cx="0.32" cy="0.28" r="0.75">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.28" />
            <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.05" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={gRingId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.45" />
          </linearGradient>
          <filter id={fSoftId} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="0.7" />
          </filter>
          <filter id={fGlowId} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="2.2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <clipPath id={clipTileId}>
            <rect x="6" y="6" width="88" height="88" rx="20" />
          </clipPath>
        </defs>

        {/* Tile base shadows & bevel */}
        <rect x="6" y="9" width="88" height="88" rx="20" fill={dark ? '#05080C' : '#0C141C'} />
        <rect x="6" y="6" width="88" height="88" rx="20" fill={`url(#${gTileId})`} />
        <g clipPath={`url(#${clipTileId})`}>
          <rect x="6" y="6" width="88" height="88" fill={`url(#${gSheenId})`} />
          <rect x="6" y="70" width="88" height="28" fill="#000000" opacity="0.18" />
          {animated && (
            <rect x="-30" y="6" width="26" height="88" fill="#E0743F" opacity="0">
              <animate
                attributeName="x"
                values="-30;100"
                dur="3.6s"
                begin="0.4s"
                repeatCount="indefinite"
                keyTimes="0;1"
                calcMode="spline"
                keySplines="0.4 0 0.2 1"
              />
              <animate
                attributeName="opacity"
                values="0;0.18;0"
                dur="3.6s"
                begin="0.4s"
                repeatCount="indefinite"
              />
            </rect>
          )}
        </g>

        {/* Central Loupe/Target Mark */}
        <g transform="translate(50 50)">
          <g>
            {animated && (
              <animateTransform
                attributeName="transform"
                type="rotate"
                from="0"
                to="360"
                dur="14s"
                repeatCount="indefinite"
              />
            )}
            <circle
              r="26"
              fill="none"
              stroke={`url(#${gRingId})`}
              strokeWidth="2.4"
              strokeOpacity="0.30"
              strokeDasharray="120 40"
            />
            <circle cx="0" cy="-26" r="2.6" fill="#fff" opacity="0.9" />
          </g>

          <circle
            r="20"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3.2"
            strokeOpacity="0.92"
            filter={`url(#${fSoftId})`}
          />
          <circle r="20" fill={dark ? '#0B1620' : '#16222E'} fillOpacity="0.35" />

          {/* Pulsing Core */}
          <g filter={`url(#${fGlowId})`}>
            <circle r="8.5" fill={`url(#${gCoreId})`}>
              {animated && (
                <animate
                  attributeName="r"
                  values="7.6;9.4;7.6"
                  dur="2.4s"
                  repeatCount="indefinite"
                  calcMode="spline"
                  keyTimes="0;0.5;1"
                  keySplines="0.4 0 0.2 1;0.4 0 0.2 1"
                />
              )}
            </circle>
            {animated && (
              <circle r="8.5" fill="none" stroke="#E0743F" strokeWidth="1.4" opacity="0">
                <animate attributeName="r" values="8.5;15" dur="2.4s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.5;0" dur="2.4s" repeatCount="indefinite" />
              </circle>
            )}
            <circle cx="-2.2" cy="-2.2" r="3" fill="#fff" opacity="0.55" />
          </g>

          <path
            d="M14.5 14.5 L30 30"
            stroke="#ffffff"
            strokeWidth="5"
            strokeLinecap="round"
            strokeOpacity="0.92"
          />
          <path
            d="M14.5 14.5 L30 30"
            stroke="#C0532E"
            strokeWidth="2"
            strokeLinecap="round"
            strokeOpacity="0.85"
          />
        </g>

        {/* Pixel Tag Indicator */}
        <rect x="14" y="14" width="7" height="7" rx="1.5" fill="#C0532E">
          {animated && (
            <animate attributeName="opacity" values="1;0.35;1" dur="2.4s" repeatCount="indefinite" />
          )}
        </rect>
      </svg>

      {showText && (
        <div className="flex flex-col select-none">
          <div className="flex items-center gap-1">
            <span className="font-serif font-bold text-lg tracking-tight leading-none text-slate-900 dark:text-white">
              Qeloma
            </span>
            <span className="font-serif font-bold text-lg tracking-tight leading-none text-orange-600 dark:text-orange-400">
              {variant}
            </span>
          </div>
          <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 dark:text-slate-400 leading-tight">
            Semantic Intelligence
          </span>
        </div>
      )}
    </div>
  );
};
