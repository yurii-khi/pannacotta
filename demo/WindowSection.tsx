import { useState } from "react";
import { IconButton, StatCard, WindowDots, WindowFrame } from "../src";
import { Icon } from "./FeedbackSection";
import { Section } from "./Section";

export function WindowSection() {
  const [last, setLast] = useState("none yet");

  return (
    <Section title="Window">
      <div className="flex items-center gap-4">
        <WindowDots />
        <span className="text-pc-label text-pc-fg-muted">Decorative, with no dots passed</span>
      </div>
      <div className="relative rounded-pc-xl bg-pc-inset p-6">
        <div aria-hidden className="absolute inset-0 overflow-hidden rounded-pc-xl">
          <div className="absolute top-6 left-12 size-24 rounded-full bg-pc-info shadow-pc-filled" />
          <div className="absolute right-16 bottom-4 size-28 rounded-full bg-pc-warning shadow-pc-filled" />
        </div>
        <WindowFrame
          className="relative"
          title="Weekly report"
          controls={
            <WindowDots
              close={{ label: "Close window", onClick: () => setLast("close") }}
              minimize={{ label: "Minimise window", onClick: () => setLast("minimise") }}
              zoom={{ label: "Zoom window", onClick: () => setLast("zoom") }}
            />
          }
          actions={
            <IconButton label="Share" size="sm" icon={<Icon d="M12 15V3M7 8l5-5 5 5M5 21h14" />} />
          }
        >
          <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
            <p className="text-pc-fg-muted">Last window action: {last}</p>
            <StatCard glass label="Orders" value="1,284" trend="+6%" tone="success" />
          </div>
        </WindowFrame>
      </div>
    </Section>
  );
}
