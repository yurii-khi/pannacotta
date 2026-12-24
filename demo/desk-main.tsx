import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Desk } from "./Desk";
import { isoDate } from "./deskJobs";
import "./demo.css";

createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    <Desk
      initialTheme={matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"}
      today={isoDate(new Date())}
    />
  </StrictMode>,
);
