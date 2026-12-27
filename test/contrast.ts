type Rgb = [r: number, g: number, b: number];
type Rgba = [r: number, g: number, b: number, a: number];

export function declarations(source: string): Map<string, string> {
  return new Map(
    [...source.matchAll(/--(?:color-)?([\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [
      name as string,
      (value as string).trim(),
    ]),
  );
}

function parse(theme: Map<string, string>, name: string): [linear: Rgb, alpha: number] {
  const value = theme.get(name);
  if (!value) throw new Error(`Unknown token --color-${name}`);
  const ref = /^var\(--color-([\w-]+)\)$/.exec(value);
  if (ref) return parse(theme, ref[1] as string);
  const oklch = /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)$/.exec(value);
  if (!oklch) throw new Error(`Unparsed colour ${value}`);
  const [l, c, h, a = "1"] = oklch.slice(1);
  return [oklchToLinear(Number(l), Number(c), Number(h)), Number(a)];
}

function resolve(theme: Map<string, string>, name: string): Rgba {
  const [linear, alpha] = parse(theme, name);
  const [r, g, b] = linear.map((v) => {
    const x = Math.min(1, Math.max(0, v));
    return x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
  }) as Rgb;
  return [r, g, b, alpha];
}

function oklchToLinear(l: number, c: number, hue: number): Rgb {
  const a = c * Math.cos((hue * Math.PI) / 180);
  const b = c * Math.sin((hue * Math.PI) / 180);
  const lms = [
    (l + 0.3963377774 * a + 0.2158037573 * b) ** 3,
    (l - 0.1055613458 * a - 0.0638541728 * b) ** 3,
    (l - 0.0894841775 * a - 1.291485548 * b) ** 3,
  ] as const;
  return [
    4.0767416621 * lms[0] - 3.3077115913 * lms[1] + 0.2309699292 * lms[2],
    -1.2684380046 * lms[0] + 2.6097574011 * lms[1] - 0.3413193965 * lms[2],
    -0.0041960863 * lms[0] - 0.7034186147 * lms[1] + 1.707614701 * lms[2],
  ];
}

function over(top: Rgba, bottom: Rgba): Rgba {
  const mix = (i: 0 | 1 | 2) => top[i] * top[3] + bottom[i] * (1 - top[3]);
  return [mix(0), mix(1), mix(2), 1];
}

function luminance([r, g, b]: Rgba): number {
  const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrast(fg: Rgba, bg: Rgba): number {
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

const solids = ["canvas", "surface", "inset", "raised"];
const signals = ["primary", "success", "warning", "danger", "info"];

type Pair = [name: string, ratio: number, least: number];

function pairs(theme: Map<string, string>): Pair[] {
  const isSet = (name: string) => (theme.get(`pc-${name}`) ?? "initial") !== "initial";
  const t = (name: string) => resolve(theme, `pc-${name}`);
  const tint = (name: string, share: number, bg: Rgba): Rgba => {
    const [r, g, b] = t(name);
    return over([r, g, b, share], bg);
  };
  const track = (bg: Rgba) => (isSet("faint") ? over(t("faint"), bg) : tint("fg", 0.1, bg));
  const picked = t(isSet("picked") ? "picked" : "raised");
  const pickedRow = isSet("picked") ? picked : tint("primary", 0.12, t("surface"));
  const stripe = tint("inset", 0.6, t("surface"));

  const solid = solids.map((name): [string, Rgba] => [name, t(name)]);
  const glass = (behind: string[]) =>
    behind.map((name): [string, Rgba] => [`glass over ${name}`, over(t("glass"), t(name))]);
  const grounds = [...solid, ...glass(solids)];
  const tracks = grounds.map(([name, bg]): [string, Rgba] => [`a track on ${name}`, track(bg)]);
  const trays = tracks.filter(([name]) => !name.endsWith("raised"));
  const rows: [string, Rgba][] = [
    ["a striped row", stripe],
    ["a selected row", pickedRow],
  ];

  const list: Pair[] = [];
  const add = (texts: string[], backdrops: [string, Rgba][], least: number) => {
    for (const text of texts)
      for (const [name, bg] of backdrops)
        list.push([`${text} on ${name}`, contrast(t(text), bg), least]);
  };
  const code = solid.map(([name, bg]): [string, Rgba] => [`code on ${name}`, tint("fg", 0.05, bg)]);

  add(["fg", "fg-muted", "danger"], [...grounds, ...rows], 4.5);
  add(["fg", "fg-muted"], [...glass(signals), ...trays, ...code, ["a picked item", picked]], 4.5);
  add(["fg"], [["a hovered secondary button", tint("fg", 0.05, t("raised"))]], 4.5);
  for (const [tone, share] of [
    ["info", 0.12],
    ["success", 0.12],
    ["warning", 0.2],
    ["danger", 0.12],
  ] as const)
    add(
      ["fg"],
      grounds.map(([name, bg]) => [`a ${tone} band on ${name}`, tint(tone, share, bg)]),
      4.5,
    );
  for (const signal of signals) add([`on-${signal}`], [[signal, t(signal)]], 4.5);
  for (const signal of ["primary", "danger"])
    add(
      [`on-${signal}`],
      solid.map(([name, bg]) => [`hovered ${signal} on ${name}`, tint(signal, 0.9, bg)]),
      4.5,
    );
  add(["fg-muted", "primary", "danger"], grounds, 3);
  add(["primary"], [...tracks, ...rows], 3);
  for (const fill of ["success", "warning", "danger"])
    add([`on-${fill}`], [[`the gloss of a ${fill} dot`, over(t("rim-on-color"), t(fill))]], 3);
  const rim = over(t(isSet("edge") ? "edge" : "rim"), picked);
  const see = (name: string, a: Rgba, b: Rgba) => list.push([name, contrast(a, b), 1.1]);
  for (const [name, bg] of grounds) see(`a track shows on ${name}`, track(bg), bg);
  for (const [name, bg] of trays)
    list.push([
      `a picked item shows on ${name}`,
      Math.max(contrast(picked, bg), contrast(rim, bg)),
      1.1,
    ]);
  see("a selected row shows on surface", pickedRow, t("surface"));
  see("a selected row shows on a striped row", pickedRow, stripe);
  return list;
}

export function describeContrast(name: string, theme: Map<string, string>) {
  describe(`${name} colours`, () => {
    it.each(pairs(theme))("%s", (_, ratio, least) => {
      expect(ratio).toBeGreaterThanOrEqual(least);
    });

    it("stay inside sRGB", () => {
      const colours = [...solids, ...signals, ...signals.map((signal) => `on-${signal}`)];
      for (const colour of [...colours, "glass", "fg", "fg-muted"]) {
        const [linear] = parse(theme, `pc-${colour}`);
        expect(Math.min(...linear), colour).toBeGreaterThan(-0.005);
        expect(Math.max(...linear), colour).toBeLessThan(1.005);
      }
    });
  });
}
