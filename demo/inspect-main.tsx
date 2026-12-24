import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Inspect } from "./inspect/Inspect";
import "./demo.css";

createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    <Inspect initialTheme={matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"} />
  </StrictMode>,
);
