import { Button } from "pannacotta";
import { cx } from "../../src/cx";
import { Backdrop } from "./Backdrop";
import { Code } from "./Code";
import { example } from "./examples";
import type { Family, Key, Layout } from "./families";
import { PropList } from "./PropList";
import type { Part } from "./reference";

export const slug = (id: string) => id.toLowerCase();

const layouts: Record<Layout, string> = {
  block: "",
  narrow: "grid max-w-72 gap-3",
  pair: "grid gap-5 sm:grid-cols-2",
  row: "flex flex-wrap items-center gap-3",
  rows: "grid gap-4 *:flex *:flex-wrap *:items-center *:gap-2",
  stack: "grid justify-items-start gap-4",
};

function Keys({ list }: { list: Key[] }) {
  return (
    <dl className="mt-6 grid max-w-md grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-pc-label">
      {list.map(({ keys, does }) => (
        <div key={does} className="col-span-full grid grid-cols-subgrid">
          <dt className="font-medium">{keys.join(" or ")}</dt>
          <dd className="text-pc-fg-muted">
            <bdi>{does}</bdi>
          </dd>
        </div>
      ))}
    </dl>
  );
}

type RowProps = {
  family: Family;
  parts: Part[];
  still: boolean;
  onStillChange: (still: boolean) => void;
};

export function Row({ family, parts, still, onStillChange }: RowProps) {
  const { id, name, about, keys, layout = "row", backdrop, moves, wide } = family;
  const { Live, source } = example(id);
  const headingId = `${slug(id)}-name`;

  return (
    <article
      id={slug(id)}
      aria-labelledby={headingId}
      className={`grid grid-cols-1 gap-x-10 gap-y-6 border-t border-pc-fg/15 py-8 md:grid-cols-[14rem_minmax(0,1fr)] md:grid-rows-[auto_1fr] ${wide ? "ledger:grid-cols-[16.25rem_minmax(0,1fr)]" : "ledger:grid-cols-[16.25rem_minmax(0,1fr)_32rem] ledger:grid-rows-1"}`}
    >
      <div
        className={cx(
          "grid content-start gap-1",
          wide ? "md:row-span-2" : "ledger:row-span-1 md:row-span-2",
        )}
      >
        <h3 id={headingId} className="text-pc-title">
          <a
            href={`#${slug(id)}`}
            className="inline-block rounded-pc-sm py-0.5 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pc-primary"
          >
            {name}
          </a>
        </h3>
        <p className="text-pc-fg-muted">
          <bdi>{about}</bdi>
        </p>
        <div className="mt-1 md:mt-4">
          <PropList parts={parts} />
        </div>
      </div>

      <div className="min-w-0">
        <div className={wide ? "" : "ledger:sticky ledger:top-24"}>
          <div
            className={cx(
              layouts[layout],
              backdrop && "relative isolate py-6",
              still && "**:animate-none!",
            )}
          >
            {backdrop && <Backdrop />}
            <Live />
          </div>
          {moves && (
            <Button
              size="sm"
              variant="ghost"
              className="-ms-4 mt-4"
              onClick={() => onStillChange(!still)}
            >
              {still ? "Resume motion" : "Pause motion"}
            </Button>
          )}
          {keys && <Keys list={keys} />}
        </div>
      </div>

      <div
        className={`min-w-0 md:col-start-2 ${wide ? "" : "ledger:col-start-3 ledger:row-start-1"}`}
      >
        <Code name={name} source={source} />
      </div>
    </article>
  );
}
