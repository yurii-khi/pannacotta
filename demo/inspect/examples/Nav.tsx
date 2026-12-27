import { useState } from "react";
import { NavItem, NavSection } from "pannacotta";
import { All, Check, Wrench } from "../icons";

export default function NavExample() {
  const [view, setView] = useState("all");

  return (
    <nav aria-label="Repairs by status">
      <NavSection data-inspect="NavSection/example" label="Workshop">
        <NavItem
          data-inspect="NavItem/example"
          icon={<All />}
          count={6}
          selected={view === "all"}
          onClick={() => setView("all")}
        >
          All repairs
        </NavItem>
        <NavItem
          data-inspect="NavItem/stand"
          icon={<Wrench />}
          count={2}
          selected={view === "stand"}
          onClick={() => setView("stand")}
        >
          On the stand
        </NavItem>
        <NavItem
          data-inspect="NavItem/ready"
          icon={<Check />}
          count={2}
          selected={view === "ready"}
          onClick={() => setView("ready")}
        >
          Ready
        </NavItem>
      </NavSection>
    </nav>
  );
}
