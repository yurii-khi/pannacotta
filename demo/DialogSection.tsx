import { useState } from "react";
import {
  Button,
  Dialog,
  Drawer,
  NavItem,
  NavSection,
  Popover,
  Segment,
  SegmentedControl,
  toast,
} from "../src";
import { Section } from "./Section";

const views = ["List", "Grid", "Map"] as const;
const periods = ["Week", "Month", "Year"] as const;

export function DialogSection() {
  const [view, setView] = useState<(typeof views)[number]>("List");
  const [confirming, setConfirming] = useState(false);
  const [menu, setMenu] = useState(false);

  return (
    <Section title="Segmented control and dialogs">
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl aria-label="View">
          {views.map((name) => (
            <Segment key={name} selected={view === name} onClick={() => setView(name)}>
              {name}
            </Segment>
          ))}
        </SegmentedControl>
        <SegmentedControl aria-label="Period">
          {periods.map((name) => (
            <Segment key={name} href={`#period-${name.toLowerCase()}`} selected={name === "Month"}>
              {name}
            </Segment>
          ))}
        </SegmentedControl>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => setConfirming(true)}>Log out</Button>
        <Button onClick={() => setMenu(true)}>Open menu</Button>
      </div>
      <Dialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Log out?"
        description="You will need to sign in again on this device."
        closeLabel="Close"
      >
        <div className="flex flex-wrap justify-end gap-2">
          <Popover label="About logging out" trigger={<Button variant="ghost">Why?</Button>}>
            Signs you out everywhere.
          </Popover>
          <Button
            onClick={() =>
              toast({ title: "Reminder set", action: { label: "Undo" }, severity: "success" })
            }
          >
            Remind me later
          </Button>
          <Button onClick={() => setConfirming(false)}>Stay</Button>
          <Button variant="danger" onClick={() => setConfirming(false)}>
            Log out
          </Button>
        </div>
      </Dialog>
      <Drawer open={menu} onOpenChange={setMenu} aria-label="Menu" closeLabel="Close menu">
        <nav aria-label="Main">
          <NavSection label="Pages">
            <NavItem href="#overview" selected>
              Overview
            </NavItem>
            <NavItem href="#ads">Ads</NavItem>
            <NavItem href="#settings">Settings</NavItem>
          </NavSection>
        </nav>
      </Drawer>
    </Section>
  );
}
