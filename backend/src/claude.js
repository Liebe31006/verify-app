// 이 파일이 하는 일은 딱 하나: "초안 텍스트를 넣으면, 검증 가능한 주장(claim) 목록을 뽑아서 돌려준다"

// Claude에게 보낼 프롬프트. {{DRAFT}} 자리에 실제 기사 초안이 들어갑니다.
const EXTRACT_PROMPT = `Extract only verifiable factual claims from this draft article.
Each claim must be a standalone, checkable statement (numbers, dates, quotes, named events) — exclude opinions, adjectives, and speculation.
Return ONLY a JSON array, with no explanation before or after it: [{"claim_id": "1", "text": "..."}]

Draft article:
"""
{{DRAFT}}
"""`;

/**
 * 초안 텍스트 -> claim 배열
 * ANTHROPIC_API_KEY가 없으면 mock(가짜) 응답을 돌려줘서,
 * 아직 키가 없어도 서버/프론트 배관이 잘 이어졌는지 먼저 확인할 수 있게 합니다.
 */
async function extractClaims(draftText) {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn("[mock 모드] ANTHROPIC_API_KEY가 없어서 진짜 Claude 대신 가짜 응답을 돌려줍니다.");
    return mockExtract(draftText);
  }

  const prompt = EXTRACT_PROMPT.replace("{{DRAFT}}", draftText);

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-5",
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Claude API 오류 (status ${response.status}): ${errText}`);
  }

  const data = await response.json();
  const rawText = data.content?.[0]?.text ?? "";
  return parseClaimsJson(rawText);
}

// Claude 응답 텍스트 안에서 JSON 배열 부분만 골라내서 파싱
function parseClaimsJson(rawText) {
  const match = rawText.match(/\[[\s\S]*\]/);
  if (!match) {
    throw new Error("Claude 응답에서 JSON 배열을 찾지 못했습니다: " + rawText.slice(0, 300));
  }
  return JSON.parse(match[0]);
}

// 키 없을 때 쓰는 아주 단순한 가짜 로직: 문장 3개를 그대로 claim처럼 반환
function mockExtract(draftText) {
  const sentences = draftText
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 3);

  if (sentences.length === 0) {
    return [{ claim_id: "1", text: "(mock) 초안이 비어있어 예시 문장을 반환합니다." }];
  }

  return sentences.map((text, i) => ({ claim_id: String(i + 1), text }));
}

module.exports = { extractClaims };
