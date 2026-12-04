/**
 * DOM 테스트 환경(jsdom 등)이 설치돼 있지 않아 실제 마운트 후 오류를 던지는 테스트는 못 한다(새 패키지 금지).
 * 대신 ① 오류 → 상태 전환 ② 오류 상태의 대체 화면 ③ 정상 상태에서 자식 그대로 렌더 ④ 다시 시도로 상태 초기화를 확인한다.
 * 실제 브라우저에서 오류를 일으켜 잡히는지는 수동 점검(보고서 6단계)으로 확인했다.
 */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ScreenErrorBoundary } from './ScreenErrorBoundary';
import { STATE_LINE } from '../data/mascotLines';

describe('ScreenErrorBoundary', () => {
  it('렌더 오류를 상태로 받아 대체 화면을 그리고, 다시 시도하면 자식으로 돌아간다', () => {
    const err = new Error('boom');
    expect(ScreenErrorBoundary.getDerivedStateFromError(err)).toEqual({ error: err });

    const ok = renderToStaticMarkup(<ScreenErrorBoundary><p>정상 화면</p></ScreenErrorBoundary>);
    expect(ok).toBe('<p>정상 화면</p>');

    const b = new ScreenErrorBoundary({ children: <p>정상 화면</p> });
    b.state = { error: err };
    const fallback = renderToStaticMarkup(<>{b.render()}</>);
    expect(fallback).toContain('role="alert"');
    expect(fallback).toContain(STATE_LINE.error);
    expect(fallback).toContain('다시 시도');

    let next: unknown = null;
    b.setState = ((s: unknown) => { next = s; }) as typeof b.setState;
    b.retry();
    expect(next).toEqual({ error: null });
  });
});
