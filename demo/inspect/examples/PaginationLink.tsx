import { Pagination, PaginationLink } from "pannacotta";

export default function PaginationLinkExample() {
  return (
    <Pagination aria-label="Older repairs" className="justify-start">
      <span data-inspect="PaginationLink" className="inline-flex rounded-full">
        <PaginationLink
          render={({ children, ...link }) => (
            <a href="#PaginationLink" {...link}>
              {children}
            </a>
          )}
        >
          Older repairs
        </PaginationLink>
      </span>
    </Pagination>
  );
}
