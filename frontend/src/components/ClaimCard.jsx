import { useState } from "react";
import { Box, Typography, Chip } from "@mui/material";

// 백엔드가 돌려주는 verdict 문자열 -> 화면에 보여줄 라벨/색상 매핑
const VERDICT_META = {
  CONFIRMED: { label: "Confirmed", color: "#1F6B3F" },
  DISPUTED: { label: "Disputed", color: "#A32D2D" },
  SINGLE_SOURCE: { label: "Single source", color: "#8A5A12" },
  UNVERIFIABLE: { label: "Unverifiable", color: "#6B7280" },
};

export default function ClaimCard({ claim }) {
  const [photoUrl, setPhotoUrl] = useState(null);
  const { text, status, verdict, sources, mock } = claim;
  const meta = verdict ? VERDICT_META[verdict] : null;

  function handlePhoto(e) {
    const file = e.target.files[0];
    if (!file) return;
    setPhotoUrl(URL.createObjectURL(file));
  }

  return (
    <Box sx={{ display: "flex", gap: 2.25, alignItems: "flex-start", py: 2.5, borderBottom: "1px solid #DCDDE0" }}>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        {status === "loading" && (
          <Typography sx={{ fontSize: 12.5, color: "#767B85", mb: 1 }}>확인 중…</Typography>
        )}
        {status === "error" && (
          <Typography sx={{ fontSize: 12.5, color: "#A32D2D", mb: 1 }}>검증 실패: {claim.error}</Typography>
        )}

        {meta && (
          <Chip
            size="small"
            label={meta.label}
            sx={{
              bgcolor: meta.color,
              color: "#fff",
              fontWeight: 700,
              fontSize: 11,
              textTransform: "uppercase",
              letterSpacing: "0.02em",
              height: 22,
              mb: 1.1,
              "& .MuiChip-label": { px: 1.1 },
            }}
          />
        )}

        <Typography
          sx={{
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontWeight: 700,
            fontSize: 20,
            lineHeight: 1.3,
            color: "#14213D",
            mb: 1,
          }}
        >
          {text}
        </Typography>

        {status === "done" && (
          <Typography sx={{ fontSize: 12.5, color: "#767B85" }}>
            {sources && sources.length > 0
              ? sources.map((s, i) => (
                  <span key={i}>
                    {i > 0 && " · "}
                    <a href={s.url} target="_blank" rel="noreferrer" style={{ color: "#767B85" }}>
                      {s.name}
                    </a>
                  </span>
                ))
              : "No matching source found"}
          </Typography>
        )}

        {mock && status === "done" && (
          <Typography sx={{ fontSize: 11, color: "#B08900", mt: 0.5 }}>
            데모 모드 — API 키 미설정으로 실제 검증이 아닌 가짜(mock) 결과입니다.
          </Typography>
        )}
      </Box>

      <Box
        component="label"
        sx={{
          width: 150,
          height: 100,
          flexShrink: 0,
          borderRadius: "2px",
          overflow: "hidden",
          cursor: "pointer",
          position: "relative",
          display: "block",
          bgcolor: "#F0F1F3",
          backgroundImage: photoUrl ? `url(${photoUrl})` : "none",
          backgroundSize: "cover",
          backgroundPosition: "center",
          "&:hover::after": {
            content: '"사진 추가"',
            position: "absolute",
            inset: 0,
            bgcolor: "rgba(20,33,61,0.55)",
            color: "#fff",
            fontSize: 11,
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          },
        }}
      >
        <input type="file" accept="image/*" style={{ display: "none" }} onChange={handlePhoto} />
      </Box>
    </Box>
  );
}
