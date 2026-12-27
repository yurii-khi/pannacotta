import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Badge, Checkbox, Segment, SegmentedControl } from "pannacotta";
import { Toasts } from "./app/Toasts";
import { Workshop } from "./app/Workshop";
import { isComponent } from "./catalogue";
import type { ComponentName } from "./catalogue";
import { CodeBlock } from "./CodeBlock";
import { closestPart, findPart, nameOf } from "./marks";
import { Outline } from "./Outline";
import { Pane } from "./Pane";
import type { View } from "./Pane";
import { installCode, stylesCode } from "./setup";
import { useInspecting, useMedia, useShownPart } from "./useParts";

const firstPart: ComponentName = "StatCard";

function nameInHash() {
  const name = location.hash.slice(1);
  return isComponent(name) ? name : undefined;
}

function firstStop(root: HTMLElement | null) {
  return root?.querySelector<HTMLElement>("button:enabled, input:enabled") ?? null;
}

type Theme = "light" | "dark";

export function Inspect({ initialTheme }: { initialTheme: Theme }) {
  const [theme, setTheme] = useState(initialTheme);
  const [inspecting, setInspecting] = useState(true);
  const [name, setName] = useState<ComponentName>(() => nameInHash() ?? firstPart);
  const [picked, setPicked] = useState<HTMLElement | null>(null);
  const [pointed, setPointed] = useState<HTMLElement | null>(null);
  const [view, setView] = useState<View>("part");
  const [expanded, setExpanded] = useState(false);
  const [page, setPage] = useState<HTMLElement | null>(null);
  const [app, setApp] = useState<HTMLElement | null>(null);
  const [stage, setStage] = useState<HTMLElement | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const lastStop = useRef<HTMLElement | null>(null);
  const roomy = useMedia("(min-width: 80rem)");

  const part = useShownPart([app, stage], name, picked);
  const inApp = part ? Boolean(app?.contains(part)) : findPart(app, name) !== null;

  const pick = useCallback((next: HTMLElement) => {
    const nextName = nameOf(next);
    if (!nextName) return;
    setPicked(next);
    setName(nextName);
    setView("part");
    history.replaceState(null, "", `#${nextName}`);
  }, []);

  const stepOut = (outer: HTMLElement) => {
    pick(outer);
    if (!closestPart(outer.parentElement)) heading.current?.focus();
  };

  const point = useCallback((next: HTMLElement | null) => setPointed(next), []);

  useInspecting(page, inspecting, pick, point);

  useEffect(() => {
    const openHash = () => {
      const next = nameInHash();
      if (!next) return;
      const onScreen = findPart(app, next);
      flushSync(() => {
        setName(next);
        setPicked((current) => (current && nameOf(current) === next ? current : null));
        setPointed(null);
        setView("part");
        setExpanded(!onScreen);
      });
      heading.current?.focus({ preventScroll: true });
      onScreen?.scrollIntoView?.({ block: "nearest" });
    };
    addEventListener("hashchange", openHash);
    return () => removeEventListener("hashchange", openHash);
  }, [app]);

  useEffect(() => {
    const remember = (event: FocusEvent) => {
      if (event.target instanceof HTMLElement) lastStop.current = event.target;
    };
    const jump = (event: KeyboardEvent) => {
      if (event.key !== "F6") return;
      event.preventDefault();
      const target = app?.contains(document.activeElement)
        ? heading.current
        : lastStop.current?.isConnected
          ? lastStop.current
          : firstStop(app);
      if (target === heading.current) flushSync(() => setView("part"));
      target?.focus();
    };
    app?.addEventListener("focusin", remember);
    document.addEventListener("keydown", jump);
    return () => {
      app?.removeEventListener("focusin", remember);
      document.removeEventListener("keydown", jump);
    };
  }, [app]);

  const pointedName = pointed && nameOf(pointed);

  return (
    <div
      ref={setPage}
      className={`${theme === "dark" ? "dark" : ""} relative isolate min-h-dvh bg-pc-canvas text-pc-body text-pc-fg scheme-light [--sheet:12rem] lg:[--sheet:1rem] dark:scheme-dark ${expanded ? "max-lg:[--sheet:60dvh]" : ""}`}
    >
      <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-24 left-[8%] size-96 rounded-full bg-pc-info opacity-15 blur-3xl" />
        <div className="absolute top-72 right-[24%] size-[28rem] rounded-full bg-pc-warning opacity-15 blur-3xl" />
      </div>

      <div className="mx-auto grid max-w-[100rem] grid-cols-[minmax(0,1fr)] gap-6 p-4 pb-[calc(var(--sheet)+2rem)] lg:grid-cols-[minmax(0,1fr)_25rem] lg:p-6">
        <div className="grid min-w-0 content-start gap-6">
          <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6">
            <h1 className="text-pc-title">pannacotta</h1>
            <p className="col-span-full row-start-2 text-pc-fg-muted sm:col-span-1">
              React components in an app you can take apart
            </p>
            <div className="flex items-center gap-4 sm:row-span-2">
              <a
                href="https://github.com/yurii-khi/pannacotta"
                className="rounded-pc-sm py-1 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pc-primary"
              >
                Source
              </a>
              <SegmentedControl aria-label="Theme">
                <Segment selected={theme === "light"} onClick={() => setTheme("light")}>
                  Light
                </Segment>
                <Segment selected={theme === "dark"} onClick={() => setTheme("dark")}>
                  Dark
                </Segment>
              </SegmentedControl>
            </div>
          </header>

          <main className="grid min-w-0 gap-10">
            <div className="grid min-w-0 gap-6">
              <div className="flex items-start justify-between gap-6">
                <div>
                  <p className="font-medium">Press any part of this app to see how it is made.</p>
                  <p className="text-pc-fg-muted">
                    The app keeps working.
                    <span className="max-lg:hidden">
                      {" "}
                      With a keyboard, tab to a part;{" "}
                      <kbd className="font-sans">
                        <Badge>F6</Badge>
                      </kbd>{" "}
                      jumps to the panel and back.
                    </span>
                  </p>
                </div>
                <Checkbox
                  checked={inspecting}
                  onChange={(event) => setInspecting(event.target.checked)}
                >
                  Inspect
                </Checkbox>
              </div>
              <div ref={setApp} className="relative">
                <Workshop roomy={roomy} />
                <Toasts />
                {inspecting && part && inApp && <Outline part={part} tag={name} />}
                {inspecting && pointedName && pointed !== part && app?.contains(pointed) && (
                  <Outline key={pointedName} quiet part={pointed} tag={pointedName} />
                )}
              </div>
            </div>

            <section aria-labelledby="setup" className="grid gap-4">
              <h2 id="setup" className="text-pc-title">
                Use it in your own app
              </h2>
              <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 xl:grid-cols-2">
                <CodeBlock
                  title={<h3 className="font-medium">Install, next to React 19 and Tailwind 4</h3>}
                  label="Install"
                  code={installCode}
                />
                <CodeBlock
                  title={<h3 className="font-medium">Add it to your stylesheet</h3>}
                  label="Stylesheet"
                  code={stylesCode}
                />
              </div>
            </section>
          </main>
        </div>

        <aside
          aria-label="Inspector"
          className="z-30 min-w-0 max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:flex max-lg:max-h-[60dvh] max-lg:flex-col lg:sticky lg:top-6 lg:h-[calc(100dvh-3rem)]"
        >
          <p role="status" className="sr-only">
            {name} in the inspector
          </p>
          <Pane
            name={name}
            part={part}
            inApp={inApp}
            inspecting={inspecting}
            view={view}
            onViewChange={(next) => {
              setView(next);
              if (next === "all") setExpanded(true);
            }}
            expanded={expanded}
            onExpandedChange={(next) => {
              setExpanded(next);
              if (!next) setView("part");
            }}
            onStepOut={stepOut}
            onPoint={(next) => setPointed(next ? findPart(app, next) : null)}
            headingRef={heading}
            stageRef={setStage}
          />
        </aside>
      </div>
    </div>
  );
}
