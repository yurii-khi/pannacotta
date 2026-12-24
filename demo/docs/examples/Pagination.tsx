import { useState } from "react";
import {
  Pagination,
  PaginationButton,
  PaginationPageSize,
} from "pannacotta";

export function Example() {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState("20");
  const pages = 60 / Number(size);

  return (
    <Pagination aria-label="Order pages">
      <PaginationPageSize
        label="Rows"
        value={size}
        onChange={(event) => {
          setSize(event.target.value);
          setPage(1);
        }}
      >
        <option>10</option>
        <option>20</option>
      </PaginationPageSize>
      Page {page} of {pages}
      <PaginationButton
        disabled={page === 1}
        onClick={() => setPage(page - 1)}
      >
        Previous
      </PaginationButton>
      <PaginationButton
        disabled={page === pages}
        onClick={() => setPage(page + 1)}
      >
        Next
      </PaginationButton>
    </Pagination>
  );
}
