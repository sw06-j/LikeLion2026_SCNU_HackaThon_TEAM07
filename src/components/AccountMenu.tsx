import React, { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, LogOut, Repeat } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useCareerStore } from '../store/useCareerStore';
import { characterById } from '../characters/characters';
import { CharacterAvatar } from './character/CharacterAvatar';
import { CharacterPickerModal } from './character/CharacterPickerModal';

/** 화면 상단 오른쪽 계정 메뉴: 선택 캐릭터 아이콘 · 닉네임 · 캐릭터 바꾸기 · 로그아웃 */
export const AccountMenu: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const character = characterById(useCareerStore((s) => s.characterId));
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!user) return null;

  const handleLogout = async () => {
    setBusy(true);
    await logout();
  };

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`계정 메뉴 (${user.nickname}, 캐릭터 ${character.name})`}
        className="inline-flex min-h-9 max-w-[11rem] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-peach/70 hover:bg-peach/10 transition cursor-pointer"
      >
        <CharacterAvatar character={character} />
        <span className="hidden truncate sm:inline">{user.nickname}</span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          className="absolute right-0 z-40 mt-2 w-48 overflow-hidden rounded-xl border border-slate-700 bg-slate-900 py-1 shadow-2xl"
        >
          <div className="border-b border-slate-800 px-3 py-2 text-[11px] text-slate-400">
            <span className="block truncate font-bold text-slate-200">{user.nickname}</span>
            <span className="block truncate">@{user.username}</span>
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              setPickerOpen(true);
            }}
            className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-xs font-semibold text-slate-200 hover:bg-slate-800 transition cursor-pointer"
          >
            <Repeat className="h-3.5 w-3.5" /> 캐릭터 바꾸기
            <span className="ml-auto text-[11px] font-normal text-slate-400">{character.name}</span>
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={busy}
            onClick={() => void handleLogout()}
            className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-xs font-semibold text-slate-200 hover:bg-slate-800 disabled:opacity-50 transition cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" /> 로그아웃
          </button>
        </div>
      )}

      <CharacterPickerModal open={pickerOpen} onClose={() => setPickerOpen(false)} />
    </div>
  );
};
