import { useState } from "react";
import type { Ref } from "react";
import { Button, Card, Tab, TabList, TabPanel, Tabs } from "pannacotta";
import { entryOf } from "./catalogue";
import type { ComponentName } from "./catalogue";
import { CodeBlock } from "./CodeBlock";
import { ComponentList } from "./ComponentList";
import { Facts, FactsTitle, KeyList, PropList, ReadOutList } from "./Facts";
import { closestPart, codeOf, exampleOf, markOf, nameOf, subjectOf } from "./marks";
import { Outline } from "./Outline";
import { useReadOut } from "./useParts";

export type View = "part" | "all";

function PartCode({ name, mark }: { name: ComponentName; mark: string }) {
  const [wholeFor, setWholeFor] = useState("");
  const { file, whole, part } = codeOf(mark);
  const showWhole = wholeFor === mark;

  return (
    <CodeBlock
      title={<FactsTitle>Code</FactsTitle>}
      label={showWhole ? file : name}
      code={showWhole ? whole : part}
    >
      <Button size="sm" variant="ghost" onClick={() => setWholeFor(showWhole ? "" : mark)}>
        {showWhole ? "Only this part" : "Whole file"}
      </Button>
    </CodeBlock>
  );
}

function Stage({
  name,
  part,
  outlined,
  ref,
}: {
  name: ComponentName;
  part: HTMLElement | null;
  outlined: boolean;
  ref: Ref<HTMLDivElement>;
}) {
  return (
    <div
      ref={ref}
      role="group"
      aria-label={`${name}, live`}
      className="relative rounded-pc-lg border border-pc-fg/10 bg-pc-canvas p-4"
    >
      {exampleOf(name)}
      {part && outlined && <Outline part={part} />}
    </div>
  );
}

export function Pane({
  name,
  part,
  inApp,
  inspecting,
  view,
  onViewChange,
  expanded,
  onExpandedChange,
  onStepOut,
  onPoint,
  headingRef,
  stageRef,
}: {
  name: ComponentName;
  part: HTMLElement | null;
  inApp: boolean;
  inspecting: boolean;
  view: View;
  onViewChange: (view: View) => void;
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  onStepOut: (part: HTMLElement) => void;
  onPoint: (name: string | null) => void;
  headingRef: Ref<HTMLHeadingElement>;
  stageRef: Ref<HTMLDivElement>;
}) {
  const { says, keys } = entryOf(name);
  const outer = closestPart(part?.parentElement ?? null);
  const outerName = outer && nameOf(outer);
  const subject = part && subjectOf(part, name);
  const read = useReadOut(subject);

  return (
    <Card
      glass
      className="flex min-h-0 flex-col [--pc-card-padding:1.25rem] max-lg:rounded-b-none max-lg:[--pc-card-padding:1rem] lg:h-full"
    >
      <Tabs
        value={view}
        onValueChange={(next) => onViewChange(next === "all" ? "all" : "part")}
        className="flex min-h-0 flex-1 flex-col gap-4"
      >
        <div className="flex items-center justify-between gap-3">
          <TabList aria-label="Inspector" className="flex-1">
            <Tab value="part">This part</Tab>
            <Tab value="all">All components</Tab>
          </TabList>
          <Button
            size="sm"
            aria-expanded={expanded}
            className="lg:hidden"
            onClick={() => onExpandedChange(!expanded)}
          >
            {expanded ? "Show less" : "Show code"}
          </Button>
        </div>

        <TabPanel
          value="part"
          className="-mx-5 -mb-5 min-h-0 overflow-y-auto px-5 pb-5 max-lg:-mx-4 max-lg:-mb-4 max-lg:px-4 max-lg:pb-4"
        >
          <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
            <div>
              <h2 ref={headingRef} tabIndex={-1} className="text-pc-title outline-none">
                {name}
              </h2>
              <p className="mt-1">{says}</p>
              <div className="mt-2 flex min-h-6 items-center gap-1.5 text-pc-label text-pc-fg-muted">
                {inApp && outerName ? (
                  <>
                    Sits inside
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-pc-fg [--pc-px:0.5em]"
                      onClick={() => onStepOut(outer)}
                    >
                      {outerName}
                    </Button>
                  </>
                ) : inApp ? (
                  "Not inside any other part"
                ) : (
                  "Not on this screen, so here it is on its own"
                )}
              </div>
            </div>
            <div
              className={`grid grid-cols-[minmax(0,1fr)] gap-6 ${expanded ? "" : "max-lg:hidden"}`}
            >
              {!inApp && <Stage ref={stageRef} name={name} part={part} outlined={inspecting} />}
              {part && <PartCode name={name} mark={markOf(part)} />}
              {read && (
                <Facts title="Screen readers get" note="read live">
                  <ReadOutList read={read} />
                </Facts>
              )}
              {keys && (
                <Facts title="Keys">
                  <KeyList keys={keys} />
                </Facts>
              )}
              <Facts title="Props">
                <PropList name={name} />
              </Facts>
            </div>
          </div>
        </TabPanel>

        <TabPanel
          value="all"
          className="-mx-5 -mb-5 min-h-0 overflow-y-auto px-5 pt-1 pb-5 max-lg:-mx-4 max-lg:-mb-4 max-lg:px-4 max-lg:pb-4"
        >
          <ComponentList current={name} onPoint={onPoint} />
        </TabPanel>
      </Tabs>
    </Card>
  );
}
