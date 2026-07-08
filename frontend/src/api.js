// verify-backend(포트 3001)와 통신하는 함수 모음.
// 백엔드가 안 켜져 있으면 여기서 던진 에러가 App.jsx에서 화면에 표시됩니다.

const API_BASE = "http://localhost:3001";

async function postJson(path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `${path} 요청이 실패했습니다 (status ${res.status})`);
  }
  return res.json();
}

// 1단계: 초안 -> claim 목록
export function extractClaims(draft) {
  return postJson("/api/extract-claims", { draft });
}

// 2단계: claim -> 관련 기사(증거) 목록
export function fetchEvidence(claim) {
  return postJson("/api/fetch-evidence", { claim });
}

// 3단계: claim + 기사 목록 -> 검증 판정
export function verifyClaim(claim, articles) {
  return postJson("/api/verify", { claim, articles });
}
