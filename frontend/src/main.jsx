import React from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider, createTheme, CssBaseline } from "@mui/material";
import App from "./App.jsx";
const theme = createTheme({
  palette: { primary: { main: "#1976d2" }, background: { default: "#f8fafc" } },
  shape: { borderRadius: 8 },
  typography: { fontFamily: "Roboto, Arial, sans-serif" },
});
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </React.StrictMode>
);
