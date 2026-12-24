import { useState } from "react";
import { NavItem, NavSection } from "pannacotta";
import { File, Inbox } from "../icons";

export function Example() {
  const [box, setBox] = useState("Inbox");
  const item = (name: string) => ({
    children: name,
    selected: name === box,
    onClick: () => setBox(name),
  });

  return (
    <nav aria-label="Mailboxes" className="grid gap-4">
      <NavSection label="Mail">
        <NavItem
          {...item("Inbox")}
          icon={<Inbox />}
          count={12}
        />
        <NavItem {...item("Drafts")} icon={<File />} />
      </NavSection>
      <NavSection label="Links">
        <NavItem href="#tabnav">A link to TabNav</NavItem>
      </NavSection>
    </nav>
  );
}
