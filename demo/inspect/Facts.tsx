import props from "virtual:component-props";
import { Badge } from "pannacotta";
import { Fragment } from "react";
import type { ReactNode } from "react";
import type { Prop } from "../componentProps";
import type { ComponentName, Entry } from "./catalogue";
import type { ReadOut } from "./readOut";

export function FactsTitle({ children }: { children: ReactNode }) {
  return <h3 className="text-pc-label font-medium text-pc-fg-muted uppercase">{children}</h3>;
}

export function Facts({
  title,
  note,
  children,
}: {
  title: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-2">
      <div className="flex items-baseline justify-between gap-3 text-pc-label text-pc-fg-muted">
        <FactsTitle>{title}</FactsTitle>
        {note}
      </div>
      {children}
    </section>
  );
}

const row = "grid grid-cols-[6rem_minmax(0,1fr)] gap-3";

function Fact({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className={row}>
      <dt className="text-pc-fg-muted">{term}</dt>
      <dd className="wrap-break-word">{children}</dd>
    </div>
  );
}

export function ReadOutList({ read }: { read: ReadOut }) {
  if (read.hidden) return <p>Decoration: hidden from screen readers.</p>;
  return (
    <dl className="grid gap-1">
      <Fact term="role">{read.role || "none, read as plain text"}</Fact>
      {read.name && <Fact term="name">{read.name}</Fact>}
      {!read.name && read.text && <Fact term="text">{read.text}</Fact>}
      {read.description && <Fact term="description">{read.description}</Fact>}
      {read.states.map(([state, value]) => (
        <Fact key={state} term={state}>
          {value}
        </Fact>
      ))}
    </dl>
  );
}

export function KeyList({ keys }: { keys: NonNullable<Entry["keys"]> }) {
  return (
    <dl className="grid gap-2">
      {keys.map(([names, effect]) => (
        <div key={effect} className={row}>
          <dt className="flex flex-wrap gap-1">
            {names.map((name) => (
              <kbd key={name} className="font-sans">
                <Badge>{name}</Badge>
              </kbd>
            ))}
          </dt>
          <dd>{effect}</dd>
        </div>
      ))}
    </dl>
  );
}

function PropRow({ props, note }: { props: Prop[]; note: ReactNode }) {
  return (
    <li className="border-t border-pc-fg/10 py-2 first:border-t-0 first:pt-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span>
          {props.map((prop, index) => (
            <Fragment key={prop.name}>
              {index > 0 && <span className="text-pc-label text-pc-fg-muted"> or </span>}
              <code className="font-mono text-[0.8125rem] font-medium">{prop.name}</code>
            </Fragment>
          ))}
        </span>
        <span className="text-pc-label text-pc-fg-muted">{note}</span>
      </div>
      <code className="font-mono text-pc-label wrap-break-word text-pc-fg-muted">
        {props.map(({ type }) => type).join(", ")}
      </code>
    </li>
  );
}

function noteOf({ need, fallback }: Prop) {
  if (need === "required") return "required";
  if (!fallback) return null;
  return (
    <>
      default <code className="font-mono">{fallback}</code>
    </>
  );
}

export function PropList({ name }: { name: ComponentName }) {
  const { own, native } = props[name] ?? { own: [], native: false };
  const alternatives = own.filter(({ need }) => need === "one of");
  const others = own.filter(({ need }) => need !== "one of");

  return (
    <>
      {own.length > 0 && (
        <ul className="grid">
          {alternatives.length > 0 && <PropRow props={alternatives} note="one is required" />}
          {others.map((prop) => (
            <PropRow key={prop.name} props={[prop]} note={noteOf(prop)} />
          ))}
        </ul>
      )}
      {native && (
        <p className="text-pc-label text-pc-fg-muted">
          {own.length > 0 ? "Also takes" : "Takes"} what its HTML element takes, such as{" "}
          <code className="font-mono">className</code>, <code className="font-mono">ref</code> and
          event handlers.
        </p>
      )}
    </>
  );
}
