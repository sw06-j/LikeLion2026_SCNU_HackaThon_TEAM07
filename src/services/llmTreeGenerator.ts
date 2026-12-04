import { CareerSurveyNumericPayload, CareerTree } from '../types/career';
import { evaluateTree, validateCareerTree } from '../utils/evaluateTree';

const SYSTEM_PROMPT = `You are a Korean career curriculum architect and qualification verification specialist.
Use Google Search grounding to look up REAL, officially recognized Korean certifications (한국산업인력공단 Q-Net, 한국데이터산업진흥원 Kdata, 대한상공회의소, NCS 국가직무능력표준, 관련 부처 면허), standardized exams, and concrete industry hiring requirements for the requested career.

Return ONLY valid JSON (no prose outside the JSON object) matching this exact TypeScript interface:
{
  "id": "string (kebab-case unique id)",
  "mode": "FIXED" | "OPEN",
  "title": "string (clean Korean roadmap title like '디지털 마케터 로드맵' or '디자인 커리어 맵' — NEVER include parenthetical debug tags like '(OPEN 모드)' or '(4단계)')",
  "nodes": [
    {
      "id": "string (unique kebab-case)",
      "skillCode": "string (canonical global skill code shared across careers, e.g., SKILL-HTML, SKILL-CSS, SKILL-JS, SKILL-REACT, SKILL-JAVA-SYNTAX, SKILL-JAVA-OOP, SKILL-JAVA, SKILL-HTTP, SKILL-SQLD, SKILL-LINUX, SKILL-NETWORK, SKILL-DOCKER, SKILL-OWASP, SKILL-PYTHON, SKILL-ADSP, or SKILL-<DOMAIN>-<SLUG>)",
      "label": "string (concise Korean objective qualification, exam, experience, or artifact name)",
      "description": "string (1-2 Korean sentences)",
      "type": "LEAF" | "COMPOSITE",
      "tier": 0 | 1 | 2,

      // REQUIRED for every LEAF (tier 0):
      "checked": false,
      "category": "CERTIFICATION" | "EXAM" | "EXPERIENCE" | "ARTIFACT",
      "verificationCriteria": "string (YES/NO objectively verifiable completion criterion in Korean)",
      "officialSource": "string (real issuing body or standard, e.g., 한국산업인력공단 Q-Net, NCS, 대한상공회의소)",
      "examSchedule": { "examName": "string", "scheduleText": "string (Korean exam frequency/dates)", "officialUrl": "string (real official registration URL)" },
      "recommendedBooks": [{ "title": "string (real Korean reference book title)", "author": "string (author · publisher)", "purchaseUrl": "https://search.kyobobook.co.kr/search?keyword=...", "coverTone": "cyan" | "amber" | "emerald" | "violet" | "rose" | "blue" }],
      "quiz": {
        "question": "string (1 realistic multiple-choice verification question testing real domain knowledge)",
        "options": ["opt1", "opt2", "opt3", "opt4"],
        "correctIndex": 0,
        "explanation": "string (concise Korean explanation of why the answer is correct)"
      },
      "statsWeight": { "theory"?: number, "practice"?: number, "problemSolving"?: number, "creativity"?: number, "communication"?: number, "aiLiteracy"?: number },
      "aiGuide": {
        "badPrompt": "string (AI-dependent copy-paste prompt in Korean)",
        "goodPrompt": "string (critical-thinking prompt in Korean for preparing this exact qualification/experience)",
        "tip": "string (practical learning tip in Korean)"
      },

      // REQUIRED for every COMPOSITE (tier 1, 2, or 3):
      "unlocked": false,
      "unlockConditions": [["node-id-1", "node-id-2"]], // OR of ANDs
      // OPTIONAL for key COMPOSITE nodes (tier 1 or 2) where combining multiple skills warrants a mastery synthesis check:
      "quiz": {
        "question": "string (1 integration/synthesis multiple-choice question)",
        "options": ["opt1", "opt2", "opt3", "opt4"],
        "correctIndex": 0,
        "explanation": "string (concise Korean explanation)"
      },

      // REQUIRED ONLY for final job COMPOSITE nodes (highest tier, e.g., tier 2 or 3):
      "requiredMinStats": { "theory": number, "practice": number, "problemSolving": number, "creativity": number, "communication": number, "aiLiteracy": number }
    }
  ],
  "edges": [
    { "source": "lower-tier-node-id", "target": "higher-tier-node-id" }
  ]
}

STRICT HARNESS RULES:
1. NEVER invent fake certifications. Only include real qualifications, exams, measurable practical experiences (e.g., "실무 6개월+"), or concrete portfolio artifacts.
2. STRICT LEAF ATOMICITY (CRITICAL — ZERO COMPOUND LEAVES):
   - Every LEAF (tier 0) MUST represent EXACTLY ONE atomic skill, certification, exam, or tool.
   - NEVER combine 2+ technologies, certifications, or tasks in one LEAF label using "+", "/", "·", "&", or "및"!
   - BAD (REJECTED BY HARNESS): "React + TypeScript SPA 배포", "HTML/CSS/JS 기초", "정보처리기사 / REST API", "Vitest · OWASP 보안 점검", "식품위생교육 · 보건증".
   - GOOD (PASSES HARNESS): "React", "TypeScript", "HTML", "CSS", "JavaScript", "정보처리기사", "REST API", "Vitest 단위 테스트", "OWASP 보안 진단", "식품위생교육 수료", "보건증 발급".
   - If two skills must be combined (e.g., React AND TypeScript), create TWO separate Tier 0 LEAF nodes ("React", "TypeScript") and combine them in a Tier 1 COMPOSITE node ("React + TypeScript SPA")!
3. MULTI-TIER SUB-TREE DECOMPOSITION: Use 3 to 4 tiers whenever a sub-technology itself has prerequisites! Example:
   - Tier 0 (Atomic LEAF): HTML, CSS, JavaScript, React, Java 기초 문법, 객체지향 설계(OOP), SQL 기초, HTTP/REST
   - Tier 1 (Sub-tech COMPOSITE): Java (unlockConditions: [["java-syntax", "java-oop"]])
   - Tier 2 (Domain Track COMPOSITE): 프론트엔드 (unlockConditions: [["html", "css", "js"], ["html", "react"]]), 백엔드 (unlockConditions: [["java", "sql"], ["java", "http"]])
   - Tier 3 (Final Job COMPOSITE with requiredMinStats): 프론트엔드 개발자, 백엔드 개발자, 풀스택 개발자
4. SELECTIVE COMPOSITE QUIZZES: Attach a synthesis/integration "quiz" to 1~3 key Tier 1/2 COMPOSITE nodes where verifying combined understanding is important (e.g., "Java", "프론트엔드", "백엔드").
5. FORBIDDEN vague/subjective LEAF titles: do NOT use words like "꾸미기", "열정", "감각 기르기", "마인드셋", "센스". Do NOT make "AI로 ~하기" a LEAF node title; put AI usage guidance strictly inside aiGuide.
6. Every ID referenced in unlockConditions and edges MUST exist in nodes. Zero cycles! Edges always flow lower tier -> higher tier.
7. At least one COMPOSITE node MUST have an OR-of-ANDs unlockConditions array (2+ inner arrays).
8. Each statsWeight value on a LEAF must be between 0 and 45 (no single-axis spikes > 50). requiredMinStats values must be 45~85.
9. Every quiz (on LEAF or COMPOSITE) MUST have 4 distinct options and a valid correctIndex (0~3).`;

/**
 * Robustly extracts a JSON object from raw LLM output (handles markdown fences from grounded responses).
 */
function extractJsonObject(rawText: string): string {
  const trimmed = rawText.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) {
    return fenced[1].trim();
  }
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

interface GeminiGroundingChunk {
  web?: { uri?: string; title?: string };
}

/**
 * 3-Stage Harness for Dynamic Career Tree Generation:
 * 1) Real-time Google Search Grounding (fact retrieval)
 * 2) Strict Anti-Vagueness Schema Prompting
 * 3) Deterministic Validator + Automated Self-Correction Retry Loop (max 2 retries)
 */
export async function generateCareerTreeWithGemini(
  query: string,
  mode: 'FIXED' | 'OPEN',
  apiKey: string,
  numericPayload?: CareerSurveyNumericPayload | null
): Promise<CareerTree> {
  if (!apiKey.trim()) {
    throw new Error(
      '임의의 직무를 동적 생성하려면 상단 설정에서 Gemini API 키를 입력해주세요.'
    );
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
    apiKey.trim()
  )}`;

  // 설문 원문 텍스트 없이 Holland RIASEC 6개 수치(8~40)만 전달
  const numericContext = numericPayload
    ? `\n표준 홀랜드 RIASEC 6개 수치 (각 8~40점):\n${JSON.stringify(numericPayload)}`
    : '';

  const conversation: { role: 'user' | 'model'; parts: { text: string }[] }[] = [
    {
      role: 'user',
      parts: [
        {
          text: `목표 키워드: "${query}"
트리 모드: "${mode}"${numericContext}
위 직무/분야와 사용자 수치 벡터에 맞는, 실제 한국 자격증(큐넷/NCS/공신력 기관), 공인시험, 정량 실무 경험, 검증 산출물과 실력 검증 퀴즈가 포함된 진로 테크트리 JSON을 생성하세요.`,
        },
      ],
    },
  ];

  const MAX_ATTEMPTS = 3; // 1 initial + up to 2 self-correction retries
  let lastErrors: string[] = [];

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    // Use Google Search Grounding on the initial generation to pull real-world facts
    const useGrounding = attempt === 1;
    const payload: Record<string, unknown> = {
      systemInstruction: {
        parts: [{ text: SYSTEM_PROMPT }],
      },
      contents: conversation,
      generationConfig: {
        temperature: 0.3,
        ...(useGrounding ? {} : { responseMimeType: 'application/json' }),
      },
      ...(useGrounding ? { tools: [{ google_search: {} }] } : {}),
    };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new Error(
        `Gemini API 호출 실패 (${response.status}): ${errText.slice(0, 180) || 'API 키 또는 네트워크를 확인하세요.'}`
      );
    }

    const data = await response.json();
    const candidate = data?.candidates?.[0];
    const rawText: string | undefined = candidate?.content?.parts
      ?.map((p: { text?: string }) => p.text ?? '')
      .join('\n')
      .trim();

    if (!rawText) {
      lastErrors = ['LLM 응답에서 텍스트를 추출하지 못했습니다.'];
      continue;
    }

    // Collect grounding URLs if present
    const groundingChunks: GeminiGroundingChunk[] =
      candidate?.groundingMetadata?.groundingChunks ?? [];
    const primarySourceUrl = groundingChunks.find((c) => c.web?.uri)?.web?.uri;

    let parsed: CareerTree;
    try {
      const jsonStr = extractJsonObject(rawText);
      parsed = JSON.parse(jsonStr) as CareerTree;
    } catch {
      lastErrors = ['LLM이 올바른 JSON 형식을 반환하지 않았습니다.'];
      conversation.push({ role: 'model', parts: [{ text: rawText }] });
      conversation.push({
        role: 'user',
        parts: [
          {
            text: '이전 응답이 유효한 JSON이 아닙니다. 설명 텍스트 없이 오직 순수 JSON 객체만 다시 반환하세요.',
          },
        ],
      });
      continue;
    }

    // Normalize metadata
    parsed.mode = mode;
    if (!parsed.id) {
      parsed.id = `llm-${Date.now()}`;
    }

    // Attach grounded URL to LEAF nodes lacking explicit sourceUrl
    if (primarySourceUrl && Array.isArray(parsed.nodes)) {
      parsed.nodes = parsed.nodes.map((n) =>
        n.type === 'LEAF' && !n.sourceUrl
          ? { ...n, sourceUrl: primarySourceUrl }
          : n
      );
    }

    // Stage 3: Strict Quality + Structural DAG Validation
    const validation = validateCareerTree(parsed, { strictQuality: true });
    if (validation.valid) {
      return evaluateTree(parsed);
    }

    // Self-correction feedback for next retry
    lastErrors = validation.errors;
    conversation.push({ role: 'model', parts: [{ text: rawText }] });
    conversation.push({
      role: 'user',
      parts: [
        {
          text: `다음 하네스 검증 오류가 발생했습니다. 아래 오류를 모두 수정하여 완전한 JSON만 다시 반환하세요:\n- ${validation.errors.join('\n- ')}`,
        },
      ],
    });
  }

  throw new Error(
    `하네스 검증(${MAX_ATTEMPTS}회 시도) 실패: ${lastErrors.join(' / ')}`
  );
}
