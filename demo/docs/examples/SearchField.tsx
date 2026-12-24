import { useState } from "react";
import { SearchField } from "pannacotta";

const glazes = ["Celadon", "Shino", "Tenmoku"];

export function Example() {
  const [query, setQuery] = useState("o");
  const found = glazes.filter((name) =>
    name.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <>
      <SearchField
        label="Glazes"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <p role="status">{found.join(", ") || "No such glaze"}</p>
    </>
  );
}
