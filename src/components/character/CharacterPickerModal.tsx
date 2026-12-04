/** 캐릭터 바꾸기 모달. 상태 소유: 없음(선택값은 useCareerStore.characterId) */
import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
import { useCareerStore } from '../../store/useCareerStore';
import { CharacterSelector } from './CharacterSelector';

export const CharacterPickerModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const characterId = useCareerStore((s) => s.characterId);
  const setCharacter = useCareerStore((s) => s.setCharacter);
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  // 부모가 매 렌더 새 함수를 넘겨도 포커스가 다시 움직이지 않게 ref 로 보관
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      previous?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-950/80 p-4 backdrop-blur-sm sm:items-center"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-slate-800 bg-slate-900 p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 id={titleId} className="text-lg font-extrabold text-white">
              학습 캐릭터 고르기
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">어떤 태도로 공부할지 함께할 동료를 골라 보세요.</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <CharacterSelector
          value={characterId}
          onSelect={(id) => {
            setCharacter(id);
            onClose();
          }}
        />
      </div>
    </div>
  );
};
