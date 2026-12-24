import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { House } from "./House";
import type { Renewal } from "./House";
import "./demo.css";

function sample(
  name: string,
  kind: Renewal["kind"],
  days: number,
  price: number,
  every: Renewal["every"],
  note: string,
): Renewal {
  const due = new Date(Date.now() + days * 864e5).toISOString().slice(0, 10);
  return { id: name.toLowerCase().replaceAll(" ", "-"), name, kind, due, price, every, note };
}

const samples = [
  sample("Boiler service", "Home", -3, 95, "year", "Ask for a morning visit."),
  sample("Rail card", "Travel", 4, 49, "year", "The photo has to be replaced too."),
  sample("Photo storage", "Online", 11, 2.99, "month", "Shared with the family."),
  sample("Car insurance", "Travel", 19, 412, "year", "Compare prices before it rolls over."),
  sample("Domain name", "Online", 26, 14.5, "year", ""),
  sample("Contents insurance", "Home", 58, 138, "year", "Cancel in writing, one month ahead."),
  sample("Password manager", "Online", 97, 36, "year", ""),
  sample("Vehicle inspection", "Travel", 143, 54, "year", "Book two weeks ahead."),
  sample("Chimney sweep", "Home", 205, 70, "year", "Needs the attic key."),
];

const loaders: Record<string, () => Promise<Renewal[]>> = {
  empty: async () => [],
  loading: () => new Promise(() => {}),
  error: async () => {
    if (performance.now() < 2000) throw new Error("Offline");
    return samples;
  },
};

const dark = matchMedia("(prefers-color-scheme: dark)");
const followScheme = () => document.documentElement.classList.toggle("dark", dark.matches);
dark.addEventListener("change", followScheme);
followScheme();

const state = new URLSearchParams(location.search).get("state") ?? "";

createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    <House load={loaders[state] ?? (async () => samples)} />
  </StrictMode>,
);
