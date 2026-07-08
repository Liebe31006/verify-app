require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { extractClaims } = require("./src/claude");
const { fetchEvidence } = require("./src/evidence");
const { verifyClaim } = require("./src/verify");

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

// 서버가 살아있는지 확인하는 용도 (브라우저에 http://localhost:3001/api/health 쳐보면 됨)
app.get("/api/health", (req, res) => {
  res.json({ ok: true, message: "Verify 백엔드가 살아있습니다." });
});

// 1단계: 초안 텍스트 -> 검증 가능한 주장(claim) 목록
app.post("/api/extract-claims", async (req, res) => {
  const { draft } = req.body;

  if (!draft || typeof draft !== "string" || draft.trim().length === 0) {
    return res.status(400).json({ error: "요청 body에 draft(문자열) 필드가 필요합니다." });
  }

  try {
    const claims = await extractClaims(draft);
    res.json({ claims, mock: !process.env.ANTHROPIC_API_KEY });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// 2단계: claim -> 관련 기사(증거) 목록
app.post("/api/fetch-evidence", async (req, res) => {
  const { claim } = req.body;

  if (!claim || typeof claim !== "string") {
    return res.status(400).json({ error: "요청 body에 claim(문자열) 필드가 필요합니다." });
  }

  try {
    const articles = await fetchEvidence(claim);
    res.json({ articles, mock: !process.env.NEWSAPI_KEY });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// 3단계: claim + 기사 목록 -> 검증 판정(verdict)
app.post("/api/verify", async (req, res) => {
  const { claim, articles } = req.body;

  if (!claim || typeof claim !== "string") {
    return res.status(400).json({ error: "요청 body에 claim(문자열) 필드가 필요합니다." });
  }

  try {
    const result = await verifyClaim(claim, articles || []);
    res.json({ ...result, mock: !process.env.ANTHROPIC_API_KEY });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Verify 백엔드 실행 중: http://localhost:${PORT}`);
  console.log(`헬스체크:            http://localhost:${PORT}/api/health`);
});
