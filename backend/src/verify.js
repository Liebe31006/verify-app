// 이 파일이 하는 일: "claim + 관련 기사 목록을 넣으면, CONFIRMED/SINGLE_SOURCE/DISPUTED/UNVERIFIABLE 중 하나로 판정한다"
// 3단계: 교차 검증 (Claude 사용, 키 없으면 mock)

const VERIFY_PROMPT = `Original claim: {{CLAIM}}
Related articles found: {{ARTICLES}}

Determine whether this claim is supported:
- CONFIRMED: 2+ independent sources support this claim
- SINGLE_SOURCE: only 1 source supports it
- DISPUTED: sources report conflicting information
- UNVERIFIABLE: no relevant articles found

Always return the source name(s) and article link(s) used for the verdict.
Return ONLY JSON, no explanation before or after it: {"verdict": "...", "sources": [{"name": "...", "url": "..."}]}`;

/**
 * claim 텍스트 + 기사 배열 -> { verdict, sources }
 * ANTHROPIC_API_KEY가 없으면 mock(가짜) 판정을 돌려줍니다.
 */
async function verifyClaim(claimText, articles) {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn("[mock 모드] ANTHROPIC_API_KEY가 없어서 가짜 검증 결과를 돌려줍니다.");
    return mockVerify(articles);
  }

  const prompt = VERIFY_PROMPT
    .replace("{{CLAIM}}", claimText)
    .replace("{{ARTICLES}}", JSON.stringify(articles));

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-5",
      max_tokens: 512,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Claude API 오류 (status ${response.status}): ${errText}`);
  }

  const data = await response.json();
  const rawText = data.content?.[0]?.text ?? "";
  const match = rawText.match(/\{[\s\S]*\}/);
  if (!match) {
    throw new Error("Claude 응답에서 JSON을 찾지 못했습니다: " + rawText.slice(0, 300));
  }
  return JSON.parse(match[0]);
}

// 키 없을 때 쓰는 단순한 가짜 판정 로직.
// 기사 개수만으로 규칙 기반 판정: 0개=UNVERIFIABLE, 1개=SINGLE_SOURCE, 2개 이상=CONFIRMED/DISPUTED 번갈아.
// 실제 사실 확인이 아니라 배관 확인용 mock이며, 항상 console.warn으로 표시합니다.
function mockVerify(articles) {
  if (!articles || articles.length === 0) {
    return { verdict: "UNVERIFIABLE", sources: [] };
  }
  if (articles.length === 1) {
    return {
      verdict: "SINGLE_SOURCE",
      sources: [{ name: articles[0].source, url: articles[0].url }],
    };
  }
  const disputed = articles.length % 2 === 0;
  return {
    verdict: disputed ? "DISPUTED" : "CONFIRMED",
    sources: articles.map((a) => ({ name: a.source, url: a.url })),
  };
}

module.exports = { verifyClaim };
