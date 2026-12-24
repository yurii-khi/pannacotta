import { useState } from "react";
import { IconRail, IconRailItem } from "pannacotta";
import { Chart, Home, Inbox } from "../icons";

const apps = { Home, Messages: Inbox, Reports: Chart };

export function Example() {
  const [app, setApp] = useState("Home");

  return (
    <IconRail aria-label="Apps">
      {Object.entries(apps).map(([name, Icon]) => (
        <IconRailItem
          key={name}
          label={name}
          icon={<Icon />}
          selected={name === app}
          onClick={() => setApp(name)}
        />
      ))}
    </IconRail>
  );
}
