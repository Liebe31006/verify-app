import { useState } from "react";
import { Box, Typography, TextField, Button } from "@mui/material";

export default function Sidebar({ draft, setDraft, onCheck, loading }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <Box
      sx={{
        width: collapsed ? 56 : 260,
        flexShrink: 0,
        borderRight: "1px solid #E1E3E8",
        bgcolor: "#FAFAFA",
        p: collapsed ? 1.5 : 2.5,
        overflow: "hidden",
        transition: "width 0.18s ease, padding 0.18s ease",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: collapsed ? "center" : "space-between",
          mb: 1.75,
        }}
      >
        {!collapsed && (
          <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#14213D" }}>Article draft</Typography>
        )}
        <Box
          component="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label="패널 접기/펼치기"
          sx={{
            width: 26,
            height: 26,
            border: "1px solid #E1E3E8",
            borderRadius: "6px",
            bgcolor: "#fff",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#6B7280",
            flexShrink: 0,
            "&:hover": { bgcolor: "#F3F4F7" },
          }}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            style={{ transform: collapsed ? "rotate(180deg)" : "none", transition: "transform 0.18s ease" }}
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </Box>
      </Box>

      {!collapsed && (
        <>
          <TextField
            multiline
            minRows={7}
            maxRows={7}
            fullWidth
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="검증할 기사 초안을 붙여넣으세요."
            sx={{ "& .MuiInputBase-root": { fontSize: 13, lineHeight: 1.6, bgcolor: "#fff" } }}
          />
          <Button
            fullWidth
            variant="contained"
            disabled={loading || !draft.trim()}
            onClick={onCheck}
            sx={{
              mt: 1.5,
              bgcolor: "#14213D",
              "&:hover": { bgcolor: "#1c2d54" },
              textTransform: "none",
              fontWeight: 600,
              boxShadow: "none",
            }}
          >
            {loading ? "확인 중…" : "▶ Check claims"}
          </Button>
        </>
      )}
    </Box>
  );
}
