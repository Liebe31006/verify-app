import { Box, Typography, Avatar } from "@mui/material";

export default function Masthead() {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        px: 3,
        py: 1.75,
        borderBottom: "3px solid #14213D",
        bgcolor: "#fff",
      }}
    >
      <Typography
        sx={{
          fontFamily: "Georgia, 'Times New Roman', serif",
          fontWeight: 700,
          fontSize: 27,
          color: "#14213D",
          letterSpacing: "-0.5px",
        }}
      >
        Verify
      </Typography>
      <Box sx={{ display: "flex", alignItems: "center", gap: 3 }}>
        <Typography
          sx={{
            fontSize: 13,
            fontWeight: 700,
            color: "#14213D",
            borderBottom: "2px solid #A32D2D",
            pb: 0.4,
          }}
        >
          Dashboard
        </Typography>
        <Avatar sx={{ width: 26, height: 26, fontSize: 11, fontWeight: 600, bgcolor: "#EDEFF3", color: "#6B7280" }}>
          JL
        </Avatar>
      </Box>
    </Box>
  );
}
