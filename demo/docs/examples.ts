import type { ComponentType } from "react";

const live = import.meta.glob<ComponentType>("./examples/*.tsx", {
  eager: true,
  import: "Example",
});

const written = import.meta.glob<string>("./examples/*.tsx", {
  eager: true,
  query: "?raw",
  import: "default",
});

export function example(id: string) {
  const path = `./examples/${id}.tsx`;
  const Live = live[path];
  const source = written[path];
  if (!Live || !source) throw new Error(`No example for ${id}`);
  return { Live, source: source.trim() };
}

export const exampleIds = Object.keys(live).map((path) => path.slice(11, -4));
