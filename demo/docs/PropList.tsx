import { Fold } from "./Fold";
import type { Part, Prop } from "./reference";

function Choice({ names }: { names: string[] }) {
  return (
    <div className="ps-3 -indent-3">
      {names.map((name, index) => (
        <dt key={name} className="inline">
          {index > 0 && <span className="font-sans text-pc-fg-muted"> or </span>}
          {name}
        </dt>
      ))}{" "}
      <dd className="inline font-sans text-pc-fg-muted">one is required</dd>
    </div>
  );
}

function Entry({ name, type, need, fallback }: Prop) {
  return (
    <div className="ps-3 -indent-3">
      <dt className="inline">{name}</dt>{" "}
      <dd className="inline text-pc-fg-muted">
        {type}
        {need === "required" && <span className="font-sans"> · required</span>}
        {fallback && (
          <>
            <span className="font-sans"> · default </span>
            {fallback}
          </>
        )}
      </dd>
    </div>
  );
}

function PartProps({ name, props, titled }: Part & { titled: boolean }) {
  const choices = props.filter(({ need }) => need === "one of").map((prop) => prop.name);

  return (
    <div>
      {titled && <h4 className="mb-1 font-medium">{name}</h4>}
      <dl className="grid gap-1 font-mono tracking-normal wrap-break-word">
        {choices.length > 0 && <Choice names={choices} />}
        {props
          .filter(({ need }) => need !== "one of")
          .map((prop) => (
            <Entry key={prop.name} {...prop} />
          ))}
      </dl>
    </div>
  );
}

export function PropList({ parts }: { parts: Part[] }) {
  const own = parts.filter(({ props }) => props.length > 0);
  const plain = parts.filter(({ props }) => props.length === 0).map(({ name }) => name);
  const count = own.reduce((sum, { props }) => sum + props.length, 0);

  return (
    <Fold label="Props" count={count}>
      <div dir="ltr" className="grid gap-4 text-pc-label">
        {own.map((part) => (
          <PartProps key={part.name} {...part} titled={parts.length > 1} />
        ))}
        {plain.length > 0 && (
          <p className="text-pc-fg-muted">
            {parts.length > 1
              ? `No props of their own: ${plain.join(", ")}.`
              : "No props of its own."}
          </p>
        )}
      </div>
    </Fold>
  );
}
