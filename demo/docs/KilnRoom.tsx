import { useState } from "react";
import {
  Avatar,
  Badge,
  Button,
  ProgressBar,
  Segment,
  SegmentedControl,
  StatCard,
  WindowDots,
  WindowFrame,
} from "pannacotta";
import { Backdrop } from "./Backdrop";

const stages = ["drying", "warming", "climbing", "top heat", "cooling"];

const kilns = {
  North: { heat: "1,060°", change: "+85° an hour", tone: "success", ready: "2:40", stage: 3 },
  South: { heat: "420°", change: "−60° an hour", tone: "info", ready: "0:50", stage: 5 },
  Test: { heat: "1,240°", change: "12° too hot", tone: "warning", ready: "4:15", stage: 4 },
} as const;

type Kiln = keyof typeof kilns;

export function KilnRoom() {
  const [kiln, setKiln] = useState<Kiln>("North");
  const [held, setHeld] = useState<Kiln[]>([]);
  const { heat, change, tone, ready, stage } = kilns[kiln];
  const holding = held.includes(kiln);

  return (
    <div className="relative isolate py-6">
      <Backdrop />
      <WindowFrame
        title="Kiln room"
        controls={<WindowDots />}
        actions={<Badge>{Object.keys(kilns).length - held.length} firing</Badge>}
      >
        <div className="grid gap-4">
          <SegmentedControl aria-label="Kiln" className="justify-self-start">
            {(Object.keys(kilns) as Kiln[]).map((name) => (
              <Segment key={name} selected={name === kiln} onClick={() => setKiln(name)}>
                {name}
              </Segment>
            ))}
          </SegmentedControl>
          <div className="grid grid-cols-1 gap-4 min-[30rem]:grid-cols-2">
            <StatCard
              label="Heat"
              value={heat}
              trend={holding ? "held" : change}
              tone={holding ? "info" : tone}
            />
            <StatCard
              label="Hours left"
              value={holding ? "–" : ready}
              className="hidden min-[30rem]:grid"
            />
          </div>
          <ProgressBar
            label={`Stage ${stage} of 5: ${stages[stage - 1]}`}
            segmented
            max={5}
            value={stage}
          />
          <div className="flex items-center gap-3">
            <Avatar initials="IR" />
            <span className="min-w-0 flex-1 text-pc-fg-muted">Loaded by Ines Roy at 06:20</span>
            <Button
              variant="primary"
              onClick={() =>
                setHeld(holding ? held.filter((name) => name !== kiln) : [...held, kiln])
              }
            >
              {holding ? "Resume firing" : "Hold the heat"}
            </Button>
          </div>
        </div>
      </WindowFrame>
    </div>
  );
}
