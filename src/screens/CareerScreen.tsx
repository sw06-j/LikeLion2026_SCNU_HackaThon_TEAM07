/**
 * 진로 분기 (FN-02): 입력 → FIXED(구체 직무) / OPEN(모호) / 되묻기(오타) / 추천(미정).
 * 입력값·되묻기·안내 문구는 이 화면의 일시 상태, 선택 결과(careerId)만 저장한다.
 */
import { useState, type FormEvent } from 'react';
import { ArrowRight, Compass, HelpCircle, Search, Target } from 'lucide-react';
import { DATA, JOBS, nodeLabel } from '../data';
import { resolveCareer } from '../domain/career';
import { useAppStore } from '../store/useAppStore';
import { useRecommendations } from '../store/derived';
import { Badge, Button, Card, cx } from '../components/ui/primitives';

export function CareerScreen() {
  const careerId = useAppStore((s) => s.careerId);
  const choose = useAppStore((s) => s.chooseCareer);
  const recs = useRecommendations();
  const [query, setQuery] = useState('');
  const [suggest, setSuggest] = useState<string[] | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const submit = (text: string) => {
    setSuggest(null);
    setNotice(null);
    const route = resolveCareer(text, DATA.jobs);
    if (route.kind === 'FIXED' || route.kind === 'OPEN') return choose(route.jobId);
    if (route.kind === 'SUGGEST') return setSuggest(route.jobIds);
    if (route.kind === 'RECOMMEND') setNotice(
      route.reason === 'UNDECIDED'
        ? '괜찮아요. 진단 결과로 고른 추천부터 살펴봐요.'
        : route.reason === 'EMPTY'
          ? '진로를 입력하거나 아래 예시·추천에서 골라 주세요.'
          : `'${text}'에 맞는 트리는 아직 없어요. 지금은 IT·개발 직군만 다뤄요. 아래 추천이나 예시에서 골라 주세요.`
    );
    document.getElementById('recommendations')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    submit(query);
  };

  return (
    <main className="mx-auto w-full max-w-3xl px-3 py-6 sm:px-6 sm:py-10">
      <div className="mb-5 text-center">
        <h1 className="text-2xl font-extrabold text-white sm:text-3xl">어떤 진로의 테크트리를 열까요?</h1>
        <p className="mt-2 text-sm text-slate-400">구체적인 직무는 목표가 고정된 트리로, '개발자'처럼 넓은 말은 탐색형 트리로 열려요.</p>
      </div>

      {careerId && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-500/30 bg-cyan-950/20 px-4 py-3 text-sm">
          <span className="text-slate-200">
            지금 진로: <b className="text-white">{JOBS[careerId].label}</b>
          </span>
          <Button size="sm" variant="secondary" onClick={() => choose(careerId)}>
            이어서 보기 <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Button>
        </div>
      )}

      <Card>
        <form onSubmit={onSubmit} className="space-y-3" role="search">
          <label htmlFor="career-input" className="text-xs font-semibold text-slate-300">
            희망 진로
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden />
              {/* 16px 글꼴: iOS 에서 입력 시 화면이 확대되지 않게 */}
              <input
                id="career-input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="예: 프론트엔드 개발자, 개발자, 아직 모르겠어요"
                autoComplete="off"
                enterKeyHint="go"
                className="min-h-12 w-full rounded-xl border border-slate-700 bg-slate-950 pl-10 pr-4 text-base text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <Button type="submit" variant="primary" size="lg">
              트리 열기 <ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
          </div>
        </form>

        <div className="mt-3 flex flex-wrap gap-2" aria-label="예시">
          {DATA.jobs.examples.map((ex) => {
            const r = resolveCareer(ex, DATA.jobs);
            const open = r.kind === 'OPEN';
            return (
              <button
                key={ex}
                type="button"
                onClick={() => submit(ex)}
                className={cx(
                  'inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition',
                  open ? 'border-violet-500/40 bg-violet-500/10 text-violet-100 hover:bg-violet-500/20' : 'border-slate-700 bg-slate-800/80 text-slate-200 hover:border-cyan-400'
                )}
              >
                {open ? <Compass className="h-3.5 w-3.5 text-violet-300" aria-hidden /> : <Target className="h-3.5 w-3.5 text-cyan-400" aria-hidden />}
                {ex}
              </button>
            );
          })}
        </div>

        {suggest && (
          <div role="alert" className="mt-4 rounded-xl border border-amber-400/40 bg-amber-500/10 p-3 text-sm text-amber-50">
            <p className="mb-2">혹시 이 직무인가요?</p>
            <div className="flex flex-wrap gap-2">
              {suggest.map((id) => (
                <Button key={id} size="sm" variant="primary" onClick={() => choose(id)}>
                  {JOBS[id].label}로 열기
                </Button>
              ))}
              <Button size="sm" variant="ghost" onClick={() => setSuggest(null)}>
                아니에요
              </Button>
            </div>
          </div>
        )}
        {notice && (
          <p role="status" className="mt-4 rounded-xl border border-slate-700 bg-slate-950/70 p-3 text-sm text-slate-200">
            {notice}
          </p>
        )}
      </Card>

      <section id="recommendations" aria-labelledby="rec-title" className="mt-6 scroll-mt-20">
        <h2 id="rec-title" className="mb-1 flex items-center gap-2 text-base font-bold text-white">
          <HelpCircle className="h-4 w-4 text-amber-300" aria-hidden /> 진로가 아직 없다면 — 진단으로 고른 추천
        </h2>
        <p className="mb-3 text-xs text-slate-400">점수로 직업을 정하지 않아요. 관심 분야·강점 축·기준까지의 거리를 규칙으로 비교해, 이유와 시작 노드를 함께 보여 드려요.</p>
        {recs.length === 0 ? (
          <p className="text-sm text-slate-400">자가진단을 마치면 추천이 나와요.</p>
        ) : (
          <ol className="grid gap-3 sm:grid-cols-3">
            {recs.map((r, i) => (
              <li key={r.jobId}>
                <button
                  type="button"
                  onClick={() => choose(r.jobId)}
                  className="group flex h-full w-full flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/80 p-4 text-left transition hover:border-amber-400/60 focus-visible:outline-2 focus-visible:outline-cyan-300"
                >
                  <span>
                    <span className="mb-2 flex items-center justify-between">
                      <Badge tone="amber">추천 {i + 1}</Badge>
                      <span className="text-[10px] font-semibold text-slate-400">목표 지정형</span>
                    </span>
                    <span className="block text-sm font-extrabold text-white">{JOBS[r.jobId].label}</span>
                    <span className="mt-1 block text-xs text-slate-400">{JOBS[r.jobId].summary}</span>
                    <ul className="mt-2 space-y-1 text-xs text-slate-300">
                      {r.reasons.map((reason) => (
                        <li key={reason}>· {reason}</li>
                      ))}
                    </ul>
                  </span>
                  <span className="mt-3 block border-t border-slate-800 pt-2 text-xs text-slate-400">
                    시작 노드: <b className="text-cyan-200">{r.startNodes.map(nodeLabel).join(', ')}</b>
                    <span className="mt-1.5 flex items-center gap-1 font-bold text-cyan-300">
                      이 트리로 시작 <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        )}
      </section>
    </main>
  );
}
