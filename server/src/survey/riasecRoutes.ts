import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import type { SurveyRepo, SurveyQuestionRow } from '../db.ts';
import type { UserRepo } from '../db.ts';
import { HttpError } from '../errors.ts';
import { getAuthUser, requireAuth } from '../auth/middleware.ts';
import { RIASEC_JOBS, RIASEC_TYPE_META, type RIASECType } from '../riasec.ts';

const TYPES: RIASECType[] = ['R', 'I', 'A', 'S', 'E', 'C'];

function publicQuestion(question: SurveyQuestionRow) {
  return {
    id: question.id,
    code: question.code,
    step: question.step,
    type: question.category,
    prompt: question.prompt,
    options: JSON.parse(question.options),
  };
}

export function createRIASECRouter(users: UserRepo, survey: SurveyRepo): Router {
  const router = Router();
  const auth = requireAuth(users);

  router.get('/questions', auth, (_req, res) => {
    res.json({
      instruction: '아래 활동을 직업으로 한다고 상상해 보세요. 할 줄 아는지는 생각하지 말고, 얼마나 하고 싶은지만 답해 주세요.',
      questions: survey.getQuestions().map(publicQuestion),
      source: '본 흥미검사 문항은 Armstrong, Allison & Rounds(2008)의 공개 도메인 RIASEC 척도를 번역·수정한 것입니다.',
    });
  });

  router.post('/submit', auth, (req, res) => {
    const me = getAuthUser(res);
    const answers = req.body?.answers as { questionId: number; score: number }[] | undefined;
    if (!Array.isArray(answers) || answers.length !== 48) {
      throw new HttpError(400, 'VALIDATION_ERROR', '48개 문항을 모두 답해야 채점할 수 있습니다.');
    }

    const scores: Record<RIASECType, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    const fiveCounts: Record<RIASECType, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    const seen = new Set<number>();

    for (const answer of answers) {
      if (!Number.isInteger(answer.questionId) || !Number.isInteger(answer.score)
        || answer.score < 1 || answer.score > 5 || seen.has(answer.questionId)) {
        throw new HttpError(400, 'VALIDATION_ERROR', '문항 또는 응답 점수가 올바르지 않습니다.');
      }
      const question = survey.findQuestion(answer.questionId);
      if (!question) throw new HttpError(400, 'VALIDATION_ERROR', '존재하지 않는 설문 문항입니다.');
      seen.add(answer.questionId);
      const type = question.category as RIASECType;
      scores[type] += answer.score;
      if (answer.score === 5) fiveCounts[type] += 1;
    }

    if (seen.size !== 48) throw new HttpError(400, 'VALIDATION_ERROR', '48개 문항에 모두 응답해야 합니다.');

    const ranked = [...TYPES].sort((a, b) =>
      scores[b] - scores[a] || fiveCounts[b] - fiveCounts[a] || a.localeCompare(b)
    );

    const sameTopCount = TYPES.filter((type) => scores[type] === scores[ranked[0]]).length;
    const hollandCode = sameTopCount > 1
      ? ranked.slice(0, sameTopCount).join('/')
      : ranked.slice(0, 3).join('');

    let warning: string | null = null;
    const range = Math.max(...TYPES.map((type) => scores[type])) - Math.min(...TYPES.map((type) => scores[type]));
    if (Math.max(...TYPES.map((type) => scores[type])) <= 20) {
      warning = '제시된 활동 전반에 흥미가 낮음';
    } else if (range < 8) {
      warning = '흥미가 아직 뚜렷하지 않음';
    }

    if (new Set(answers.map((answer) => answer.score)).size === 1) {
      warning = warning ? `${warning}. 전부 같은 점수로 답했는지 성의 있게 다시 확인해 주세요.` : '전부 같은 점수로 답했는지 성의 있게 다시 확인해 주세요.';
    }

    const weights = (code: string) => {
      const result = new Map<RIASECType, number>();
      code.slice(0, 3).split('').forEach((type, index) => {
        result.set(type as RIASECType, [3, 2, 1][index]);
      });
      return result;
    };

    const userWeights = weights(ranked.slice(0, 3).join(''));
    const recommendations = RIASEC_JOBS.map(([id, name, jobCode, aiImpact, requiredSkills]) => {
      const jobWeights = weights(jobCode);
      let numerator = 0;
      for (const type of new Set([...userWeights.keys(), ...jobWeights.keys()])) {
        numerator += (userWeights.get(type) ?? 0) * (jobWeights.get(type) ?? 0);
      }
      return {
        id,
        name,
        hollandCode: jobCode,
        aiImpact,
        requiredSkills,
        matchRate: Math.round((numerator / 14) * 100),
      };
    }).sort((a, b) => b.matchRate - a.matchRate).slice(0, 5);

    const descriptions = ranked.slice(0, 2).map((type) => ({
      type,
      rank: ranked.indexOf(type) + 1,
      ...RIASEC_TYPE_META[type],
    }));

    const sessionId = randomUUID();
    const savedResponses = answers.map((answer) => ({ questionId: answer.questionId, score: answer.score }));
    survey.saveRIASECResult(
      sessionId,
      me.id,
      scores,
      hollandCode,
      warning,
      JSON.stringify(recommendations),
      savedResponses,
    );

    res.status(201).json({
      sessionId,
      hollandCode,
      scores,
      topDescriptions: descriptions,
      recommendations,
      warning,
      source: '본 흥미검사 문항은 Armstrong, Allison & Rounds(2008)의 공개 도메인 RIASEC 척도를 번역·수정한 것입니다.',
    });
  });

  router.get('/profile', auth, (_req, res) => {
    const me = getAuthUser(res);
    const latest = survey.findLatestResult(me.id);
    if (!latest) {
      res.json({ completed: false, profile: null });
      return;
    }

    const recommendations = JSON.parse(latest.recommendations_json);
    const topTypes = latest.holland_code.includes('/')
      ? latest.holland_code.split('/')
      : latest.holland_code.split('').slice(0, 2);
    const topDescriptions = topTypes.map((type, index) => ({
      type,
      rank: index + 1,
      ...RIASEC_TYPE_META[type as RIASECType],
    }));
    res.json({
      completed: true,
      profile: {
        sessionId: latest.session_id,
        hollandCode: latest.holland_code,
        scores: {
          R: latest.score_r,
          I: latest.score_i,
          A: latest.score_a,
          S: latest.score_s,
          E: latest.score_e,
          C: latest.score_c,
        },
        recommendations,
        warning: latest.warning,
        completedAt: latest.created_at,
      },
    });
  });

  return router;
}
