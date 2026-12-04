/** 학습 캐릭터 카드. 상태 소유: 이미지 로드 실패 여부만(일시). 선택 정보는 부모/스토어가 갖는다 */
import { useState, type ReactNode } from 'react';
import type { CharacterDef } from '../../characters/characters';
import { Mascot } from '../Mascot';
import './LearningCharacter.css';

export interface LearningCharacterProps {
  character: CharacterDef;
  size?: 'sm' | 'md';
  badge?: ReactNode;
  /** 카드 아래 한 줄 (예: 축 비교 코멘트). 없으면 hint */
  message?: string;
  selected?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
}

export function LearningCharacter({ character: c, size = 'md', badge, message, selected, onClick, ariaLabel }: LearningCharacterProps) {
  const [broken, setBroken] = useState(false);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      aria-label={ariaLabel ?? `${c.name} · ${c.subtitle}`}
      data-size={size}
      className={`lc-card lc-anim-${c.animStyle}`}
      style={{ ['--accent' as string]: c.accentColor }}
    >
      <span className={c.mascot ? 'lc-stage lc-stage--mascot' : 'lc-stage'} aria-hidden>
        <span className="lc-glow" />
        <span className="lc-shadow" />
        {c.mascot ? (
          <Mascot size={size === 'sm' ? 'sm' : 'md'} />
        ) : broken ? (
          <span className="lc-fallback">🐾</span>
        ) : (
          <img className="lc-img" src={c.imageUrl} alt="" onError={() => setBroken(true)} draggable={false} />
        )}
      </span>
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-1.5">
          <span className="text-sm font-extrabold text-white">{c.name}</span>
          <span className="text-[11px] text-slate-400">{c.subtitle}</span>
          {badge && <span className="lc-badge">{badge}</span>}
        </span>
        {size === 'md' && <span className="mt-0.5 block text-xs text-slate-300">{c.role}</span>}
        <span className="mt-1 block text-xs leading-snug text-slate-400">{message ?? c.hint}</span>
      </span>
    </button>
  );
}
