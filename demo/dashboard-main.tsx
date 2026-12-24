import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Dashboard } from "./Dashboard";
import { themeFromUrl } from "./themeFromUrl";
import "./demo.css";

const preferred = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    <Dashboard initialTheme={themeFromUrl() ?? preferred} />
  </StrictMode>,
);
