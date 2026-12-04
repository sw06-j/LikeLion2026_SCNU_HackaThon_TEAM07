/** 화면 하나가 렌더 중 오류를 내도 앱 전체가 하얗게 죽지 않게 (App.tsx 에서 화면마다 감싼다) */
import { Component, type ReactNode } from 'react';
import { STATE_LINE } from '../data/mascotLines';
import { Mascot } from './Mascot';

export class ScreenErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  retry = () => this.setState({ error: null });
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert" className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-16 text-center">
        <Mascot size="sm" mood="worried" message={STATE_LINE.error} />
        <p className="text-sm text-slate-300">화면을 그리다 문제가 생겼어요.</p>
        <button
          type="button"
          onClick={this.retry}
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-gradient-to-r from-brand to-cyan-400 px-4 text-sm font-bold text-slate-950 shadow-lg shadow-brand/25 hover:brightness-110 transition cursor-pointer"
        >
          다시 시도
        </button>
      </div>
    );
  }
}
