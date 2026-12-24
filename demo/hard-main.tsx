import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Hard } from "./Hard";
import "./demo.css";

createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    <Hard initialTheme={matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"} />
  </StrictMode>,
);
