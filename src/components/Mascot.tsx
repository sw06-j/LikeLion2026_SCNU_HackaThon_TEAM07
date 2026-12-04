/**
 * 마스코트 고양이 — "다 해주진 않지만 옆에서 지켜봐 주는 고양이".
 * 지금은 이미지가 1장이라 모든 mood 가 같은 그림을 쓴다. 표정 이미지가 생기면 MOOD_SRC 매핑만 바꾼다.
 * 그림은 CSS 로 찌그러뜨리거나 색을 바꾸지 않는다(위치 이동만). reduced-motion 이면 떠 있는 움직임을 끈다.
 */
import catDefault from '../assets/mascot/cat-default.png';
import { cx } from '../utils/cx';

export type MascotMood = 'default' | 'happy' | 'thinking' | 'worried';

export const MOOD_SRC: Record<MascotMood, string> = {
  default: catDefault,
  happy: catDefault,
  thinking: catDefault,
  worried: catDefault,
};

const SIZE = { sm: 'h-9 w-[1.6rem]', md: 'h-24 w-[4.2rem]', lg: 'h-36 w-[6.3rem]' } as const; // 원본 비율 143:207 유지

export interface MascotProps {
  mood?: MascotMood;
  size?: keyof typeof SIZE;
  /** 있으면 말풍선. 모바일은 위, 넓은 화면은 오른쪽 */
  message?: string;
  /** 의미가 있는 그림이면 alt. 없으면 장식으로 처리(alt="" + aria-hidden) */
  alt?: string;
  /**
   * 흰 스티커 외곽선(기본 true). 배경 제거 때 원본의 흰 테두리가 같이 지워져서 CSS drop-shadow 4겹(상하좌우 2px)으로 보완한다.
   * 테두리가 살아 있는 고해상도 투명 PNG를 받으면 false 로 끈다. 그림 자체(색·형태)는 건드리지 않는다.
   */
  outlined?: boolean;
  /** 말풍선 위치. auto = 좁은 화면은 위·넓은 화면은 오른쪽, side = 항상 오른쪽 */
  bubble?: 'auto' | 'side';
  className?: string;
}

const OUTLINE = 'drop-shadow(2px 0 0 #fff) drop-shadow(-2px 0 0 #fff) drop-shadow(0 2px 0 #fff) drop-shadow(0 -2px 0 #fff)';
const SHADOW = 'drop-shadow(0 6px 10px rgba(0, 0, 0, 0.35))';

export function Mascot({ mood = 'default', size = 'md', message, alt, outlined = true, bubble = 'auto', className }: MascotProps) {
  const img = (
    <img
      src={MOOD_SRC[mood]}
      alt={alt ?? ''}
      aria-hidden={alt ? undefined : true}
      data-mood={mood}
      draggable={false}
      data-outlined={outlined || undefined}
      style={{ filter: outlined ? `${OUTLINE} ${SHADOW}` : SHADOW }}
      className={cx('mascot-float shrink-0 select-none object-contain', SIZE[size])}
    />
  );
  if (!message) return <span className={cx('inline-flex', className)}>{img}</span>;
  return (
    <div className={cx('flex items-center gap-2', bubble === 'side' ? 'flex-row' : 'flex-col-reverse sm:flex-row sm:items-end', className)}>
      {img}
      <p className="relative max-w-[16rem] min-w-0 rounded-2xl border border-peach/40 bg-slate-800/95 px-3.5 py-2 text-sm leading-snug text-slate-100 shadow-lg">
        {message}
        {/* 꼬리: 모바일은 아래(고양이 쪽), 넓은 화면은 왼쪽 */}
        <span
          aria-hidden
          className={cx(
            'absolute h-3 w-3 border-b border-r border-peach/40 bg-slate-800',
            bubble === 'side'
              ? '-left-1.5 top-1/2 -translate-y-1/2 rotate-[135deg]'
              : '-bottom-1.5 left-1/2 -translate-x-1/2 rotate-45 sm:-left-1.5 sm:bottom-4 sm:translate-x-0 sm:rotate-[135deg]'
          )}
        />
      </p>
    </div>
  );
}
