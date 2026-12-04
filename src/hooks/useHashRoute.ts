/**
 * 단일 페이지 안의 화면 전환을 주소의 해시(#/result 등)와 맞춘다.
 * 라우터 라이브러리 없이 브라우저 '뒤로 가기'가 동작하게 하는 최소 구현.
 */
import { useEffect, useRef } from 'react';
import { SCREENS, useAppStore, type ScreenId } from '../store/useAppStore';

const parse = (hash: string): ScreenId | null => {
  const id = hash.replace(/^#\/?/, '') as ScreenId;
  return SCREENS.includes(id) ? id : null;
};

export function useHashRoute(screen: ScreenId) {
  const setScreen = useAppStore((s) => s.setScreen);
  const first = useRef(true);

  useEffect(() => {
    const target = `#/${screen}`;
    if (first.current) {
      first.current = false;
      const fromHash = parse(window.location.hash);
      if (fromHash && fromHash !== screen) {
        setScreen(fromHash); // 주소로 직접 들어온 경우 그 화면 (가드는 App 이 적용)
        return;
      }
      if (window.location.hash !== target) window.history.replaceState(null, '', target);
      return;
    }
    if (window.location.hash !== target) window.history.pushState(null, '', target);
  }, [screen, setScreen]);

  useEffect(() => {
    const onPop = () => {
      const next = parse(window.location.hash);
      if (next) setScreen(next);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [setScreen]);
}
