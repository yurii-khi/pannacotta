import { useState } from "react";
import { Button, EmptyState } from "pannacotta";
import { Inbox } from "../icons";

export function Example() {
  const [query, setQuery] = useState("kiln");
  const clear = (
    <Button onClick={() => setQuery("")}>Clear search</Button>
  );

  return (
    <div role="status">
      <EmptyState icon={<Inbox />} action={query && clear}>
        {query
          ? `No messages about “${query}”.`
          : "No messages today."}
      </EmptyState>
    </div>
  );
}
