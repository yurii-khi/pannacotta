import { useState } from "react";
import { Pagination, PaginationButton, PaginationPageSize } from "pannacotta";

const total = 48;

export default function PaginationExample() {
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const last = Math.ceil(total / size) - 1;

  return (
    <Pagination data-inspect="Pagination" aria-label="Repairs" className="justify-start">
      <PaginationPageSize
        data-inspect="PaginationPageSize"
        label="Rows"
        value={size}
        onChange={(event) => {
          setSize(Number(event.target.value));
          setPage(0);
        }}
      >
        <option>10</option>
        <option>20</option>
      </PaginationPageSize>
      <span>
        {page * size + 1}–{Math.min(total, (page + 1) * size)} of {total}
      </span>
      <PaginationButton
        data-inspect="PaginationButton"
        disabled={page === 0}
        onClick={() => setPage(page - 1)}
      >
        Previous
      </PaginationButton>
      <PaginationButton
        data-inspect="PaginationButton/next"
        disabled={page === last}
        onClick={() => setPage(page + 1)}
      >
        Next
      </PaginationButton>
    </Pagination>
  );
}
