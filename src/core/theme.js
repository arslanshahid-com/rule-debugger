import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "dark",
    background: { default: "#080b12", paper: "#0f1320" },
    primary: { main: "#3d8ef8", light: "#6aaeff", dark: "#1a5abf" },
    secondary: { main: "#22d3ee" },
    error: { main: "#f25c54" },
    warning: { main: "#f59e0b" },
    success: { main: "#22c55e" },
    text: {
      primary: "#dce8ff",
      secondary: "#6b7fa8",
    },
  },
  typography: {
    fontFamily: '"JetBrains Mono", "Fira Code", monospace',
    h6: { fontWeight: 700, letterSpacing: "0.02em" },
    subtitle2: {
      letterSpacing: "0.08em",
      textTransform: "uppercase",
      fontSize: "0.65rem",
    },
    body2: { fontSize: "0.75rem" },
    caption: { fontSize: "0.65rem", fontFamily: '"JetBrains Mono", monospace' },
  },
  shape: { borderRadius: 6 },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: "none", border: "1px solid #1e2840" },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderColor: "#1a2035",
          padding: "6px 12px",
          fontSize: "0.72rem",
          fontFamily: '"JetBrains Mono", monospace',
        },
        head: {
          background: "#0f1320",
          color: "#5a7099",
          fontWeight: 700,
          fontSize: "0.62rem",
          letterSpacing: "0.1em",
          textTransform: "uppercase",
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontFamily: '"JetBrains Mono", monospace',
          fontWeight: 700,
          fontSize: "0.6rem",
          letterSpacing: "0.08em",
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          fontSize: "0.75rem",
          fontFamily: '"JetBrains Mono", monospace',
          "& fieldset": { borderColor: "#1e2840" },
        },
      },
    },
    MuiSlider: {
      styleOverrides: {
        valueLabel: {
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: "0.65rem",
        },
      },
    },
    MuiAccordion: {
      styleOverrides: {
        root: { backgroundImage: "none", "&:before": { display: "none" } },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: { borderRadius: 4, margin: "1px 6px", padding: "8px 10px" },
      },
    },
  },
});

export default theme;
