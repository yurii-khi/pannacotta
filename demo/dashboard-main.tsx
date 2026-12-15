import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Dashboard } from "./Dashboard";
import "./demo.css";

createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    <Dashboard
      initialTheme={matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"}
    />
  </StrictMode>,
);
