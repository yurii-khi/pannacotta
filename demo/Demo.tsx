import { useState } from "react";
import { ToastProvider } from "../src";
import { ButtonSection } from "./ButtonSection";
import { CardSection } from "./CardSection";
import { CodeSection } from "./CodeSection";
import { DialogSection } from "./DialogSection";
import { AlertSection, ToastSection, ToolbarSection } from "./FeedbackSection";
import { FieldSection } from "./FieldSection";
import { ProgressSection } from "./ProgressSection";
import { NavigationSection } from "./NavSection";
import { CheckboxSection, OverlaySection } from "./OverlaySection";
import { TableSection } from "./TableSection";
import { TabsSection } from "./TabsSection";
import { TreeSection } from "./TreeSection";
import { WindowSection } from "./WindowSection";
import { Section } from "./Section";

const scale = [
  ["50", "bg-warm-50"],
  ["100", "bg-warm-100"],
  ["200", "bg-warm-200"],
  ["300", "bg-warm-300"],
  ["400", "bg-warm-400"],
  ["500", "bg-warm-500"],
  ["600", "bg-warm-600"],
  ["700", "bg-warm-700"],
  ["800", "bg-warm-800"],
  ["900", "bg-warm-900"],
  ["950", "bg-warm-950"],
] as const;

const surfaces = [
  ["canvas", "bg-pc-canvas border border-pc-line"],
  ["surface", "bg-pc-surface border border-pc-line"],
  ["inset", "bg-pc-inset border border-pc-line"],
  ["raised", "bg-pc-raised shadow-pc-raised"],
] as const;

const signals = [
  ["primary", "bg-pc-primary text-pc-on-primary"],
  ["success", "bg-pc-success text-pc-on-success"],
  ["warning", "bg-pc-warning text-pc-on-warning"],
  ["danger", "bg-pc-danger text-pc-on-danger"],
  ["info", "bg-pc-info text-pc-on-info"],
] as const;

const radii = [
  ["sm", "rounded-pc-sm"],
  ["md", "rounded-pc-md"],
  ["lg", "rounded-pc-lg"],
  ["xl", "rounded-pc-xl"],
  ["full", "rounded-full"],
] as const;

type Theme = "Light" | "Dark";

function Sheet({ theme, onToast }: { theme: Theme; onToast: () => void }) {
  return (
    <div
      className={`${theme === "Dark" ? "dark" : "pc-light"} space-y-8 rounded-pc-xl bg-pc-canvas p-6 text-pc-body text-pc-fg shadow-pc-pane`}
    >
      <h2 className="text-pc-title">{theme}</h2>

      <ButtonSection />

      <CheckboxSection />

      <FieldSection />

      <CodeSection />

      <TabsSection />

      <NavigationSection />

      <CardSection />

      <TreeSection />

      <TableSection />

      <OverlaySection />

      <ToolbarSection />

      <ToastSection onToast={onToast} />

      <AlertSection />

      <ProgressSection />

      <DialogSection />

      <WindowSection />

      <Section title="Neutral scale">
        <ul className="grid grid-cols-11 gap-1">
          {scale.map(([step, className]) => (
            <li key={step} className="space-y-1 text-center text-pc-label text-pc-fg-muted">
              <div className={`${className} h-10 rounded-pc-sm border border-pc-line`} />
              {step}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Surfaces">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {surfaces.map(([name, className]) => (
            <li key={name} className={`${className} rounded-pc-lg p-4`}>
              <p>{name}</p>
              <p className="text-pc-fg-muted">muted text</p>
            </li>
          ))}
        </ul>
        <div className="relative overflow-hidden rounded-pc-xl bg-pc-inset p-6">
          <div aria-hidden className="absolute inset-0">
            <div className="absolute top-3 left-8 size-16 rounded-full bg-pc-primary shadow-pc-filled" />
            <div className="absolute top-10 left-1/2 size-14 rounded-full bg-pc-warning shadow-pc-filled" />
            <div className="absolute right-10 bottom-3 size-20 rounded-full bg-pc-success shadow-pc-filled" />
          </div>
          <div className="relative rounded-pc-lg pc-glass p-4">
            <p>glass</p>
            <p className="text-pc-fg-muted">muted text over a blurred backdrop</p>
          </div>
        </div>
      </Section>

      <Section title="Signals">
        <ul className="flex flex-wrap gap-2">
          {signals.map(([name, className]) => (
            <li key={name} className={`${className} rounded-full px-3 py-1 shadow-pc-filled`}>
              {name}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Radius and shadow">
        <ul className="flex flex-wrap gap-3">
          {radii.map(([name, className]) => (
            <li
              key={name}
              className={`${className} flex size-14 items-center justify-center bg-pc-surface text-pc-label text-pc-fg-muted shadow-pc-raised`}
            >
              {name}
            </li>
          ))}
          <li className="flex h-14 items-center rounded-pc-md bg-pc-raised px-4 shadow-pc-raised">
            raised
          </li>
        </ul>
      </Section>

      <Section title="Type">
        <div className="space-y-2">
          <p className="text-pc-display tabular-nums">1,284</p>
          <p className="text-pc-title">Title</p>
          <p>Body text for everyday reading.</p>
          <p className="text-pc-label text-pc-fg-muted uppercase">Label</p>
        </div>
      </Section>
    </div>
  );
}

export function Demo() {
  const [toastTheme, setToastTheme] = useState<Theme>("Light");

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-6 text-pc-fg">
      <header>
        <h1 className="text-pc-title">pannacotta</h1>
        <p className="text-pc-fg-muted">
          Components and tokens in light and dark, and{" "}
          <a href="dashboard.html" className="underline">
            a dashboard composed from them
          </a>
          .
        </p>
      </header>
      <div className="grid gap-6 lg:grid-cols-2">
        <Sheet theme="Light" onToast={() => setToastTheme("Light")} />
        <Sheet theme="Dark" onToast={() => setToastTheme("Dark")} />
      </div>
      <div className={toastTheme === "Dark" ? "dark" : "pc-light"}>
        <ToastProvider />
      </div>
    </main>
  );
}
