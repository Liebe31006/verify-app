// 이 파일이 하는 일: "claim(주장) 텍스트를 넣으면, 관련 기사 목록(증거)을 찾아서 돌려준다"
// 2단계: 주장 -> 관련 기사 검색 (NewsAPI 사용, 키 없으면 mock)

/**
 * claim 텍스트 -> 관련 기사 배열 [{ source, url, snippet }]
 * NEWSAPI_KEY가 없으면 mock(가짜) 응답을 돌려줘서,
 * 아직 키가 없어도 서버/프론트 배관이 잘 이어졌는지 먼저 확인할 수 있게 합니다.
 */
async function fetchEvidence(claimText) {
  if (!process.env.NEWSAPI_KEY) {
    console.warn("[mock 모드] NEWSAPI_KEY가 없어서 가짜 뉴스 검색 결과를 돌려줍니다.");
    return mockFetchEvidence(claimText);
  }

  const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(
    claimText
  )}&pageSize=5&language=en&apiKey=${process.env.NEWSAPI_KEY}`;

  const response = await fetch(url);
  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`NewsAPI 오류 (status ${response.status}): ${errText}`);
  }

  const data = await response.json();
  return (data.articles || []).map((a) => ({
    source: a.source?.name || "unknown",
    url: a.url,
    snippet: a.description || "",
  }));
}

// 키 없을 때 쓰는 단순한 가짜 로직.
// claim 텍스트 길이(% 3)로 0~2개의 가짜 기사를 만들어, 데모에서 UNVERIFIABLE / SINGLE_SOURCE / CONFIRMED·DISPUTED가
// 골고루 나오도록 합니다. 실제 검증 결과가 아니라 배관 확인용 mock임을 항상 로그로 남깁니다.
function mockFetchEvidence(claimText) {
  const n = claimText.length % 3; // 0, 1, 2개
  const sources = ["Le Monde", "AFP", "Reuters", "Le Parisien"];
  const articles = [];
  for (let i = 0; i < n; i++) {
    articles.push({
      source: sources[i % sources.length],
      url: `https://example.com/mock-article-${i + 1}`,
      snippet: claimText.slice(0, 80),
    });
  }
  return articles;
}

module.exports = { fetchEvidence };
