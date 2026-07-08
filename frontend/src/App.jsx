import { useState } from "react";
import { Box, Typography } from "@mui/material";
import Masthead from "./components/Masthead";
import Sidebar from "./components/Sidebar";
import ClaimCard from "./components/ClaimCard";
import { extractClaims, fetchEvidence, verifyClaim } from "./api";

const SAMPLE_DRAFT = `City council approved a 40 million euro transit budget yesterday. Officials say ridership rose 18% this year, though the transit union disputes that figure. The budget passed by a 7-2 council vote. The mayor called it "a turning point for the city."`;

export default function App() {
  const [draft, setDraft] = useState(SAMPLE_DRAFT);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleCheck() {
    setLoading(true);
    setError("");
    setClaims([]);

    try {
      const { claims: extracted } = await extractClaims(draft);
      setClaims(extracted.map((c) => ({ ...c, status: "loading" })));

      // claim마다 순서대로 증거 수집 -> 검증 판정을 호출하고, 끝나는 대로 화면을 갱신합니다.
      for (const c of extracted) {
        try {
          const { articles } = await fetchEvidence(c.text);
          const result = await verifyClaim(c.text, articles);
          setClaims((prev) =>
            prev.map((p) =>
              p.claim_id === c.claim_id
                ? { ...p, status: "done", verdict: result.verdict, sources: result.sources, mock: result.mock }
                : p
            )
          );
        } catch (err) {
          setClaims((prev) =>
            prev.map((p) => (p.claim_id === c.claim_id ? { ...p, status: "error", error: err.message } : p))
          );
        }
      }
    } catch (err) {
      setError(
        err.message ||
          "백엔드에 연결하지 못했습니다. verify-backend가 http://localhost:3001 에서 실행 중인지 확인하세요."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Box
      sx={{
        maxWidth: 1200,
        mx: "auto",
        my: 5,
        borderRadius: "12px",
        overflow: "hidden",
        border: "1px solid #D6D9E0",
        boxShadow: "0 8px 24px rgba(20,33,61,0.10)",
        bgcolor: "#fff",
      }}
    >
      <Masthead />
      <Box sx={{ display: "flex" }}>
        <Sidebar draft={draft} setDraft={setDraft} onCheck={handleCheck} loading={loading} />
        <Box sx={{ flex: 1, px: 3.5, py: 2.5, minWidth: 0 }}>
          <Typography
            sx={{
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontWeight: 700,
              fontSize: 24,
              color: "#14213D",
              mb: 0.5,
            }}
          >
            Recent
          </Typography>

          {error && <Typography sx={{ color: "#A32D2D", fontSize: 13, mt: 1 }}>{error}</Typography>}

          <Box sx={{ borderTop: "1px solid #DCDDE0", mt: 1.25 }}>
            {claims.map((c) => (
              <ClaimCard key={c.claim_id} claim={c} />
            ))}
            {!loading && claims.length === 0 && !error && (
              <Typography sx={{ fontSize: 13, color: "#9096A0", py: 3 }}>
                왼쪽에 기사 초안을 넣고 Check claims를 눌러보세요.
              </Typography>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
