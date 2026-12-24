import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { reference } from "virtual:reference";
import { Docs } from "./docs/Docs";
import "./docs/docs.css";

createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    <Docs
      reference={reference}
      initialTheme={matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"}
    />
  </StrictMode>,
);
