import type * as pc from "pannacotta";

type Refusers<P> = P extends unknown
  ? {
      [K in keyof P]-?: object extends Pick<P, K>
        ? undefined extends Required<P>[K]
          ? never
          : K
        : never;
    }[keyof P]
  : never;

type None<T extends never> = T;

type Parameter<F> = F extends (props: infer P, ...rest: never[]) => unknown ? P : never;

// @ts-expect-error an optional prop that refuses undefined is caught
export type Probe = None<Refusers<{ open?: boolean }>>;

export type Exports = None<
  { [K in keyof typeof pc]: Refusers<Parameter<(typeof pc)[K]>> }[keyof typeof pc]
>;

export type Links = None<Refusers<pc.ButtonLinkProps>>;
