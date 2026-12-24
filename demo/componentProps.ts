import ts from "typescript";
import type { Plugin } from "vite";

export type Prop = {
  name: string;
  type: string;
  need: "required" | "one of" | "optional";
  fallback?: string;
};

export type ComponentProps = { own: Prop[]; native: boolean };

const root = `${import.meta.dirname}/..`;
const moduleId = "virtual:component-props";
const longestFallback = 24;

const isExternal = (symbol: ts.Symbol | undefined) =>
  symbol?.declarations?.every((node) => node.getSourceFile().fileName.includes("/node_modules/")) ??
  false;

const isOptional = (symbol: ts.Symbol) => Boolean(symbol.flags & ts.SymbolFlags.Optional);

function typeText(checker: ts.TypeChecker, type: ts.Type): string[] {
  if (type.flags & ts.TypeFlags.Undefined) return [];
  if (type.isUnion() && !isExternal(type.aliasSymbol))
    return type.types.flatMap((member) => typeText(checker, member));
  return [checker.typeToString(type, undefined, ts.TypeFormatFlags.NoTruncation)];
}

function joinTypes(parts: string[]) {
  const unique = [...new Set(parts)];
  const both = unique.includes("true") && unique.includes("false");
  const named = both
    ? [...unique.filter((part) => part !== "true" && part !== "false"), "boolean"]
    : unique;
  return named
    .map((part) => (named.length > 1 && part.includes("=>") ? `(${part})` : part))
    .join(" | ");
}

function componentFunction(checker: ts.TypeChecker, symbol: ts.Symbol) {
  const node = symbol.valueDeclaration;
  if (node && ts.isFunctionDeclaration(node)) return node;
  if (!node || !ts.isVariableDeclaration(node) || !node.initializer) return undefined;
  if (!ts.isCallExpression(node.initializer)) return undefined;
  const [inner] = node.initializer.arguments;
  const target = inner && checker.getSymbolAtLocation(inner)?.valueDeclaration;
  return target && ts.isFunctionDeclaration(target) ? target : undefined;
}

function fallbacks(checker: ts.TypeChecker, symbol: ts.Symbol) {
  const pattern = componentFunction(checker, symbol)?.parameters[0]?.name;
  if (!pattern || !ts.isObjectBindingPattern(pattern)) return new Map<string, string>();
  return new Map(
    pattern.elements.flatMap((element) => {
      const text = element.initializer?.getText();
      const key = (element.propertyName ?? element.name).getText().replaceAll('"', "");
      return text && text.length <= longestFallback ? [[key, text] as const] : [];
    }),
  );
}

function needOf(name: string, required: Set<string>[]): Prop["need"] {
  if (required.every((names) => names.has(name))) return "required";
  const together = new Set(
    required.filter((names) => names.has(name)).flatMap((names) => [...names]),
  );
  const replaced = required
    .filter((names) => !names.has(name))
    .every((names) => [...names].some((other) => !together.has(other)));
  return together.size > 0 && replaced ? "one of" : "optional";
}

function describe(checker: ts.TypeChecker, symbol: ts.Symbol): ComponentProps {
  const [signature] = checker
    .getTypeOfSymbol(symbol)
    .getCallSignatures()
    .filter((candidate) => candidate.parameters.length > 0);
  const parameter = signature?.parameters[0];
  if (!parameter) return { own: [], native: false };

  const type = checker.getTypeOfSymbol(parameter);
  const shapes = (type.isUnion() ? type.types : [type]).map((shape) =>
    checker.getPropertiesOfType(shape),
  );
  const required = shapes.map(
    (shape) =>
      new Set(shape.filter((prop) => !isExternal(prop) && !isOptional(prop)).map((p) => p.name)),
  );
  const defaults = fallbacks(checker, symbol);
  const types = new Map<string, string[]>();
  for (const prop of shapes.flat()) {
    if (isExternal(prop) || prop.name === "ref") continue;
    types.set(prop.name, [
      ...(types.get(prop.name) ?? []),
      ...typeText(checker, checker.getTypeOfSymbol(prop)),
    ]);
  }

  return {
    own: [...types]
      .filter(([, parts]) => parts.length > 0)
      .map(([name, parts]) => {
        const fallback = defaults.get(name);
        return {
          name,
          type: joinTypes(parts),
          need: needOf(name, required),
          ...(fallback && { fallback }),
        };
      })
      .sort((a, b) => Number(b.need !== "optional") - Number(a.need !== "optional")),
    native: shapes.flat().some(isExternal),
  };
}

export function readComponentProps() {
  const entry = `${root}/src/index.ts`;
  const config = ts.getParsedCommandLineOfConfigFile(`${root}/tsconfig.json`, undefined, {
    ...ts.sys,
    onUnRecoverableConfigFileDiagnostic: () => undefined,
  });
  const program = ts.createProgram([entry], { ...config?.options, types: [] });
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(entry);
  const library = source && checker.getSymbolAtLocation(source);
  if (!library) throw new Error(`No exports found in ${entry}`);

  const props = Object.fromEntries(
    checker
      .getExportsOfModule(library)
      .map((symbol) =>
        symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol,
      )
      .filter((symbol) => symbol.flags & ts.SymbolFlags.Value)
      .map((symbol) => [symbol.name, describe(checker, symbol)]),
  );
  const files = program
    .getSourceFiles()
    .map((file) => file.fileName)
    .filter((file) => !file.includes("/node_modules/"));
  return { props, files };
}

export function componentProps(): Plugin {
  return {
    name: "component-props",
    resolveId: (id) => (id === moduleId ? `\0${moduleId}` : undefined),
    load(id) {
      if (id !== `\0${moduleId}`) return;
      const { props, files } = readComponentProps();
      files.forEach((file) => this.addWatchFile(file));
      return `export default ${JSON.stringify(props)}`;
    },
  };
}
