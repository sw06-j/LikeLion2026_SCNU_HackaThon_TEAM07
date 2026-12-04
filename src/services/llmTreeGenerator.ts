import { CareerSurveyNumericPayload, CareerTree } from '../types/career';
import { evaluateTree, validateCareerTree } from '../utils/evaluateTree';

const SYSTEM_PROMPT = `You are a career curriculum architect designing a DAG skill tree for the AI era.
Return ONLY valid JSON matching this TypeScript interface:
{
  "id": "string (kebab-case unique id)",
  "mode": "FIXED" | "OPEN",
  "title": "string (Korean title)",
  "nodes": [
    {
      "id": "string (unique kebab-case)",
      "label": "string (concise Korean skill or job name)",
      "description": "string (1-2 Korean sentences)",
      "type": "LEAF" | "COMPOSITE",
      "tier": 0 | 1 | 2,
      // Only for LEAF (tier 0):
      "checked": false,
      "statsWeight": { "theory"?: number, "practice"?: number, "problemSolving"?: number, "creativity"?: number, "communication"?: number, "aiLiteracy"?: number },
      "aiGuide": {
        "badPrompt": "string (AI-dependent copy-paste prompt in Korean)",
        "goodPrompt": "string (critical-thinking prompt in Korean)",
        "tip": "string (practical learning tip in Korean)"
      },
      // Only for COMPOSITE (tier 1 or 2):
      "unlocked": false,
      "unlockConditions": [["node-id-1", "node-id-2"]], // OR of ANDs
      // Only for final job COMPOSITE (tier 2):
      "requiredMinStats": { "theory": number, "practice": number, "problemSolving": number, "creativity": number, "communication": number, "aiLiteracy": number }
    }
  ],
  "edges": [
    { "source": "lower-tier-node-id", "target": "higher-tier-node-id" }
  ]
}

STRICT RULES:
1. Create 5~6 LEAF nodes (tier 0), 2~3 mid COMPOSITE nodes (tier 1), and 1 final job COMPOSITE node (tier 2) if mode is FIXED, or 3 final job COMPOSITE nodes (tier 2) if mode is OPEN.
2. Every ID referenced in unlockConditions and edges MUST exist in nodes.
3. No cycles! Edges must always go from lower tier to higher tier (source -> target).
4. At least one COMPOSITE node should demonstrate an OR-of-ANDs unlockConditions array (2+ inner arrays).
5. All text must be natural Korean. statsWeight values per LEAF should sum to ~40-65 across 2-4 axes so stats grow smoothly without spikes. requiredMinStats values must be between 45 and 85.`;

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

  const userPrompt = `목표 키워드: "${query}"
트리 모드: "${mode}"${numericContext}
위 직무/분야와 사용자 수치 벡터에 맞는 AI 시대 진로 테크트리 JSON을 생성하세요.`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: SYSTEM_PROMPT }],
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: userPrompt }],
        },
      ],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.4,
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(
      `Gemini API 호출 실패 (${response.status}): ${errText.slice(0, 180) || 'API 키 또는 네트워크를 확인하세요.'}`
    );
  }

  const data = await response.json();
  const rawText: string | undefined =
    data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!rawText) {
    throw new Error('LLM 응답에서 트리 JSON을 추출하지 못했습니다.');
  }

  let parsed: CareerTree;
  try {
    parsed = JSON.parse(rawText) as CareerTree;
  } catch {
    throw new Error('LLM이 올바른 JSON 형식을 반환하지 않았습니다.');
  }

  // Normalize mode and ID
  parsed.mode = mode;
  if (!parsed.id) {
    parsed.id = `llm-${Date.now()}`;
  }

  // Strict Validator Check (ID integrity + DAG cycle check)
  const validation = validateCareerTree(parsed);
  if (!validation.valid) {
    throw new Error(
      `생성된 트리가 무결성 검증에 실패했습니다: ${validation.errors.join(' / ')}`
    );
  }

  return evaluateTree(parsed);
}
