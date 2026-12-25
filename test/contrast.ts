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

const solidSurfaces = ["canvas", "surface", "inset", "raised"];
const signals = ["primary", "success", "warning", "danger", "info"];
const textOn = (backdrops: string[]) =>
  ["fg", "fg-muted"].flatMap((text) => backdrops.map((backdrop) => [text, backdrop]));

export function describeContrast(name: string, theme: Map<string, string>) {
  describe(`${name} meets WCAG AA`, () => {
    const isSet = (name: string) => (theme.get(`pc-${name}`) ?? "initial") !== "initial";
    const t = (name: string) => resolve(theme, `pc-${name}`);
    const picked = () => t(isSet("picked") ? "picked" : "raised");
    const faint = (): Rgba => {
      const [r, g, b] = t("fg");
      return isSet("faint") ? t("faint") : [r, g, b, 0.1];
    };

    it.each(textOn(solidSurfaces))("%s on %s", (text, bg) => {
      expect(contrast(t(text), t(bg))).toBeGreaterThanOrEqual(4.5);
    });

    it.each(textOn([...solidSurfaces, ...signals]))("%s on glass over %s", (text, bg) => {
      expect(contrast(t(text), over(t("glass"), t(bg)))).toBeGreaterThanOrEqual(4.5);
    });

    it.each(textOn(solidSurfaces))("%s in a code block on %s", (text, bg) => {
      const [red, green, blue] = t("fg");
      expect(contrast(t(text), over([red, green, blue, 0.05], t(bg)))).toBeGreaterThanOrEqual(4.5);
    });

    it.each(signals.map((signal) => [`on-${signal}`, signal]))("%s on %s", (text, fill) => {
      expect(contrast(t(text), t(fill))).toBeGreaterThanOrEqual(4.5);
    });

    it.each(["success", "warning", "danger"])("window dot glyph on %s under the gloss", (fill) => {
      expect(contrast(t(`on-${fill}`), over(t("rim-on-color"), t(fill)))).toBeGreaterThanOrEqual(3);
    });

    it.each(solidSurfaces)("danger text on %s, solid and under glass", (bg) => {
      expect(contrast(t("danger"), t(bg))).toBeGreaterThanOrEqual(4.5);
      expect(contrast(t("danger"), over(t("glass"), t(bg)))).toBeGreaterThanOrEqual(4.5);
    });

    it.each(
      ["fg-muted", "primary", "danger"].flatMap((edge) => solidSurfaces.map((bg) => [edge, bg])),
    )("%s control edge on %s, solid and under glass", (edge, bg) => {
      expect(contrast(t(edge), t(bg))).toBeGreaterThanOrEqual(3);
      expect(contrast(t(edge), over(t("glass"), t(bg)))).toBeGreaterThanOrEqual(3);
    });

    it("keeps its colours inside sRGB", () => {
      const colours = [...solidSurfaces, ...signals, ...signals.map((signal) => `on-${signal}`)];
      for (const name of [...colours, "glass", "fg", "fg-muted"]) {
        const [linear] = parse(theme, `pc-${name}`);
        expect(Math.min(...linear), name).toBeGreaterThan(-0.005);
        expect(Math.max(...linear), name).toBeLessThan(1.005);
      }
    });

    it.each(["fg", "fg-muted", "danger"])("%s on a selected table row", (text) => {
      const [red, green, blue] = t("primary");
      const fill = isSet("picked") ? t("picked") : over([red, green, blue, 0.12], t("surface"));
      expect(contrast(t(text), fill)).toBeGreaterThanOrEqual(4.5);
    });

    it("keeps fg and fg-muted readable on a picked item and in a faint track", () => {
      for (const text of ["fg", "fg-muted"]) {
        expect(contrast(t(text), picked())).toBeGreaterThanOrEqual(4.5);
        expect(contrast(t(text), over(faint(), t("surface")))).toBeGreaterThanOrEqual(4.5);
      }
    });
  });
}
