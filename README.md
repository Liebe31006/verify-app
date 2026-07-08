# Verify — 실행 방법

기사 초안을 넣으면 문장별 주장(claim)을 뽑아서, 관련 기사를 찾고, CONFIRMED / DISPUTED / SINGLE SOURCE / UNVERIFIABLE 로 판정해주는 웹앱입니다.

폴더 구성:
- `backend/`  — Express 서버 (Node.js). 3개 API 제공: 주장 추출 → 증거 수집 → 검증 판정
- `frontend/` — React + MUI 웹 화면 (Vite)

## 1. 처음 한 번만: 설치

터미널(맥은 "터미널", 윈도우는 "명령 프롬프트" 또는 "PowerShell") 두 개를 열어주세요. 하나는 백엔드용, 하나는 프론트엔드용입니다.

**터미널 1 (backend)**
```
cd backend
npm install
```

**터미널 2 (frontend)**
```
cd frontend
npm install
```

## 2. 실행

**터미널 1 (backend) — 먼저 실행**
```
cd backend
npm start
```
`Verify 백엔드 실행 중: http://localhost:3001` 이라는 메시지가 뜨면 정상입니다.

**터미널 2 (frontend)**
```
cd frontend
npm run dev
```
터미널에 뜨는 `http://localhost:5173` 주소를 브라우저로 열면 화면이 보입니다.

## 3. 사용법

1. 왼쪽 "Article draft" 칸에 기사 초안을 붙여넣습니다. (샘플 문장이 기본으로 들어가 있습니다.)
2. "Check claims" 버튼을 누릅니다.
3. 오른쪽 "Recent"에 문장별 판정 결과가 뜹니다. 각 카드 오른쪽의 네모를 클릭하면 사진을 붙일 수 있습니다.

## 4. API 키 (선택 사항)

지금은 API 키 없이도 실행되도록 **mock(가짜) 모드**로 동작합니다. 화면에 "데모 모드" 문구가 뜨는 건 실제 검증이 아니라 배관(연결) 확인용 가짜 결과라는 뜻입니다.

실제 Claude/뉴스 검색으로 동작하게 하려면 `backend` 폴더 안의 `.env.example`을 복사해서 `.env`로 만들고 키를 채워주세요.
```
cp .env.example .env
```
- `ANTHROPIC_API_KEY` — 없으면 주장 추출/검증 판정이 mock으로 동작
- `NEWSAPI_KEY` — 없으면 증거(기사) 검색이 mock으로 동작

## 5. 백엔드 API 요약 (개발 참고용)

| 엔드포인트 | 입력 | 출력 |
|---|---|---|
| `POST /api/extract-claims` | `{ draft }` | `{ claims: [{claim_id, text}], mock }` |
| `POST /api/fetch-evidence` | `{ claim }` | `{ articles: [{source, url, snippet}], mock }` |
| `POST /api/verify` | `{ claim, articles }` | `{ verdict, sources: [{name, url}], mock }` |

프론트엔드(`frontend/src/api.js`)는 이 세 개를 순서대로 호출합니다.
