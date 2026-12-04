/** 헤더·메뉴용 작은 캐릭터 아이콘 (장식용, 이름은 옆 텍스트나 aria-label 이 전달) */
import React, { useState } from 'react';
import type { CharacterDef } from '../../characters/characters';
import { Mascot } from '../Mascot';

export const CharacterAvatar: React.FC<{ character: CharacterDef }> = ({ character: c }) => {
  const [broken, setBroken] = useState(false);
  if (c.mascot) return <Mascot size="sm" outlined={false} className="-my-1" />;
  if (broken) return <span aria-hidden className="text-base leading-none">🐾</span>;
  return (
    <img
      src={c.imageUrl}
      alt=""
      aria-hidden
      draggable={false}
      onError={() => setBroken(true)}
      className="h-6 w-6 shrink-0 object-contain"
    />
  );
};
