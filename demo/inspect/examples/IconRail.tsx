import { useState } from "react";
import { IconRail, IconRailItem } from "pannacotta";
import { Booked, Page, Wrench } from "../icons";

const places = [
  { label: "Repairs", icon: <Wrench /> },
  { label: "Calendar", icon: <Booked /> },
  { label: "Invoices", icon: <Page /> },
];

export default function IconRailExample() {
  const [current, setCurrent] = useState("Repairs");

  return (
    <IconRail data-inspect="IconRail" aria-label="Apps">
      {places.map((place) => (
        <IconRailItem
          key={place.label}
          data-inspect="IconRailItem"
          {...place}
          selected={place.label === current}
          onClick={() => setCurrent(place.label)}
        />
      ))}
    </IconRail>
  );
}
