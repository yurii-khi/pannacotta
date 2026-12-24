import { Code } from "./Code";
import type { Group } from "./families";
import { Fold } from "./Fold";
import { KilnRoom } from "./KilnRoom";
import type { Reference } from "./reference";
import { slug } from "./Row";

function Contents({ groups }: { groups: Group[] }) {
  return (
    <nav
      aria-label="Components"
      className="grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-4 lg:grid-cols-7"
    >
      {groups.map(({ name, families }) => (
        <div key={name}>
          <p className="mb-1 text-pc-label font-medium text-pc-fg-muted">{name}</p>
          <ul>
            {families.map((family) => (
              <li key={family.id}>
                <a
                  href={`#${slug(family.id)}`}
                  className="inline-block rounded-pc-sm py-0.5 hover:underline focus-visible:outline-2 focus-visible:outline-pc-primary"
                >
                  {family.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function Opening({ reference, groups }: { reference: Reference; groups: Group[] }) {
  return (
    <div className="grid gap-8 pt-8">
      <div className="grid grid-cols-1 gap-x-10 gap-y-6 lg:grid-cols-2 lg:grid-rows-[auto_1fr]">
        <div className="grid gap-3">
          <h1 className="text-pc-display">pannacotta</h1>
          <p className="max-w-[34rem] text-pc-title font-normal text-balance">
            <bdi>{reference.description}</bdi>
          </p>
        </div>
        <div className="min-w-0 self-center lg:row-span-2">
          <KilnRoom />
        </div>
        <div className="grid min-w-0 content-start gap-6">
          <Code name="Install" label="Install" wrap source={reference.install} />
          <Code name="Stylesheet" label="In your stylesheet" source={reference.stylesheet} />
          <p className="text-pc-fg-muted">
            <bdi>
              Needs React 19 and Tailwind CSS v4. Every component also takes a className, a ref and
              the props of its own element.
            </bdi>
          </p>
        </div>
      </div>
      <Fold label="Components" count={groups.flatMap(({ families }) => families).length}>
        <Contents groups={groups} />
      </Fold>
    </div>
  );
}
