import React from 'react';

interface CompassLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
}

const SIZE_MAP = {
  sm: { icon: 'w-7 h-7', title: 'text-base', sub: 'text-[10px]' },
  md: { icon: 'w-9 h-9', title: 'text-xl', sub: 'text-[11px]' },
  lg: { icon: 'w-11 h-11', title: 'text-2xl', sub: 'text-xs' },
};

export const CompassLogo: React.FC<CompassLogoProps> = ({
  size = 'sm',
  showSubtitle = false,
}) => {
  const s = SIZE_MAP[size];

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`relative flex items-center justify-center rounded-xl bg-slate-900/90 border border-cyan-400/30 shadow-[0_0_16px_rgba(34,211,238,0.18)] p-1 ${s.icon}`}
      >
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
        >
          <defs>
            <linearGradient
              id="compassRing"
              x1="4"
              y1="4"
              x2="44"
              y2="44"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#22d3ee" />
              <stop offset="1" stopColor="#fbbf24" />
            </linearGradient>
          </defs>
          <circle
            cx="24"
            cy="24"
            r="19"
            stroke="url(#compassRing)"
            strokeWidth="2"
            strokeOpacity="0.85"
          />
          <circle
            cx="24"
            cy="24"
            r="14"
            stroke="#334155"
            strokeWidth="1"
            strokeDasharray="2 3"
          />
          {/* North-East Cyan Needle */}
          <polygon points="34,14 26.5,26.5 21.5,21.5" fill="#22d3ee" />
          {/* South-West Amber Needle */}
          <polygon points="14,34 21.5,21.5 26.5,26.5" fill="#fbbf24" />
          <circle cx="24" cy="24" r="2.6" fill="#f8fafc" />
        </svg>
      </div>

      <div className="flex flex-col leading-none">
        <span
          className={`font-extrabold tracking-tight bg-gradient-to-r from-white via-cyan-100 to-amber-200 bg-clip-text text-transparent ${s.title}`}
        >
          나침반
        </span>
        {showSubtitle && (
          <span className={`mt-0.5 font-medium text-slate-400 ${s.sub}`}>
            AI 시대 진로 항해 지도
          </span>
        )}
      </div>
    </div>
  );
};
