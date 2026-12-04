/**
 * 서버 채점(/api/riasec/submit)과 같은 방식으로 유형별 점수(8문항 합, 8~40)를 계산한다.
 * 서버 응답에는 scores 가 없어서(RIASEC_API.md 와 다름), 화면이 가진 문항 유형·응답으로 구한다.
 * 결과는 useCareerStore.setSurveyNumericPayload 로 넘겨 대시보드 기본 스탯·추천 일치도에 쓴다.
 */
import type { RiasecKey, RiasecScores } from '../types/career';

export function riasecScoresFromAnswers(
  questions: { id: number; type: RiasecKey }[],
  answers: Record<number, number>
): RiasecScores {
  const scores: RiasecScores = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  for (const q of questions) {
    const raw = answers[q.id];
    if (raw === undefined) continue;
    scores[q.type] += Math.min(5, Math.max(1, Math.round(raw)));
  }
  return scores;
}
