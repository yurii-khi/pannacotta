import { useEffect, useState } from "react";
import { Button, EmptyState, ToastProvider } from "pannacotta";
import { groups } from "./families";
import type { Family } from "./families";
import { Opening } from "./Opening";
import type { Part, Reference } from "./reference";
import { Row, slug } from "./Row";
import { TopBar } from "./TopBar";
import type { Direction, Theme } from "./TopBar";

const total = groups.flatMap(({ families }) => families).length;

function matches({ name, about }: Family, parts: Part[], query: string) {
  const text = [
    name,
    about,
    ...parts.flatMap((part) => [part.name, ...part.props.map((prop) => prop.name)]),
  ];
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.join(" ").toLowerCase().includes(word));
}

export function Docs({ reference, initialTheme }: { reference: Reference; initialTheme: Theme }) {
  const [theme, setTheme] = useState(initialTheme);
  const [direction, setDirection] = useState<Direction>("ltr");
  const [query, setQuery] = useState("");
  const [still, setStill] = useState(false);

  useEffect(() => {
    const page = document.documentElement;
    page.classList.toggle("dark", theme === "dark");
    page.style.colorScheme = theme;
    page.dir = direction;
  }, [theme, direction]);

  useEffect(() => {
    const show = () => {
      const target = document.getElementById(location.hash.slice(1));
      if (target?.closest("[hidden]")) setQuery("");
      requestAnimationFrame(() => target?.scrollIntoView());
    };
    if (location.hash) show();
    window.addEventListener("hashchange", show);
    return () => window.removeEventListener("hashchange", show);
  }, []);

  const filter = (next: string) => {
    setQuery(next);
    document.documentElement.scrollTop = 0;
  };

  const partsOf = ({ parts }: Family) =>
    parts.flatMap((name) => reference.parts.find((part) => part.name === name) ?? []);

  const shown = groups.map(({ name, families }) => ({
    name,
    rows: families.map((family) => {
      const parts = partsOf(family);
      return { family, parts, hidden: !matches(family, parts, query.trim()) };
    }),
  }));
  const count = shown.flatMap(({ rows }) => rows).filter(({ hidden }) => !hidden).length;
  const found = count === total ? `${total} components` : `${count} of ${total} components`;

  return (
    <ToastProvider>
      <div id="top" className="mx-auto max-w-[88rem] px-4 pb-24 md:px-8">
        <a
          href="#components"
          className="sr-only rounded-pc-md bg-pc-raised focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-40 focus:px-4 focus:py-2"
        >
          Skip to the components
        </a>
        <TopBar
          query={query}
          onQueryChange={filter}
          found={found}
          theme={theme}
          onThemeChange={setTheme}
          direction={direction}
          onDirectionChange={setDirection}
        />
        <main>
          <div hidden={query.trim() !== ""}>
            <Opening reference={reference} groups={groups} />
          </div>
          <div id="components" tabIndex={-1} className="outline-none">
            {shown.map(({ name, rows }) => (
              <section
                key={name}
                aria-labelledby={`${slug(name)}-group`}
                hidden={rows.every(({ hidden }) => hidden)}
              >
                <h2 id={`${slug(name)}-group`} className="pt-12 pb-4 text-pc-display text-[2rem]">
                  {name}
                </h2>
                {rows.map(({ family, parts, hidden }) => (
                  <div key={family.id} hidden={hidden} className="first-of-type:*:scroll-mt-16">
                    <Row family={family} parts={parts} still={still} onStillChange={setStill} />
                  </div>
                ))}
              </section>
            ))}
          </div>
          <div role="status">
            {count === 0 && (
              <EmptyState action={<Button onClick={() => filter("")}>Show all</Button>}>
                Nothing here is called “{query.trim()}”.
              </EmptyState>
            )}
          </div>
        </main>
      </div>
    </ToastProvider>
  );
}
