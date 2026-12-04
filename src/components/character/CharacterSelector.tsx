/** 캐릭터 선택/교체. 상태 소유: 없음(선택값은 부모가 소유, onSelect 로만 알림) */
import { CHARACTERS } from '../../characters/characters';
import { LearningCharacter } from './LearningCharacter';

export function CharacterSelector({ value, onSelect, variant = 'grid' }: { value: string; onSelect: (id: string) => void; variant?: 'row' | 'grid' }) {
  return (
    <div role="group" aria-label="학습 캐릭터 선택" className={variant === 'row' ? 'flex gap-3 overflow-x-auto pb-2' : 'grid gap-3 sm:grid-cols-3'}>
      {CHARACTERS.map((c) => (
        <div key={c.id} className={variant === 'row' ? 'w-64 shrink-0' : ''}>
          <LearningCharacter character={c} selected={c.id === value} badge={c.id === value ? '선택됨' : undefined} onClick={() => onSelect(c.id)} />
        </div>
      ))}
    </div>
  );
}
