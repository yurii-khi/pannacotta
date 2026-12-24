import { useState } from "react";
import { TabLink, TabNav } from "pannacotta";

export function Example() {
  const [page, setPage] = useState("Orders");

  return (
    <TabNav aria-label="Account">
      {["Orders", "Addresses", "Payment"].map((name) => (
        <TabLink
          key={name}
          href="#tabnav"
          selected={name === page}
          onClick={() => setPage(name)}
        >
          {name}
        </TabLink>
      ))}
    </TabNav>
  );
}
