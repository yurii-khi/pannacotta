import { readdirSync, readFileSync } from "node:fs";
import ts from "typescript";
import type { Plugin } from "vite";

export type Prop = {
  name: string;
  type: string;
  need: "required" | "one of" | "optional";
  fallback?: string | undefined;
};

export type Part = { name: string; props: Prop[] };

export type Reference = {
  description: string;
  install: string;
  stylesheet: string;
  parts: Part[];
};

const isOwn = (node: ts.Node) => !node.getSourceFile().fileName.includes("/node_modules/");

const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();

function writtenType(node: ts.TypeNode): string {
  const members = ts.isUnionTypeNode(node) ? [...node.types] : [node];
  return members
    .filter((member) => member.kind !== ts.SyntaxKind.UndefinedKeyword)
    .map((member, _, { length }) =>
      oneLine(
        (length === 1 && ts.isParenthesizedTypeNode(member) ? member.type : member).getText(),
      ).replace(/ & DataAttributes|DataAttributes & /, ""),
    )
    .join(" | ");
}

function literals(node: ts.TypeNode, checker: ts.TypeChecker): ts.TypeNode[] | undefined {
  if (ts.isTypeReferenceNode(node)) {
    const named = checker.getSymbolAtLocation(node.typeName);
    const alias =
      named && named.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(named) : named;
    const declaration = alias?.declarations?.find(ts.isTypeAliasDeclaration);
    return declaration && isOwn(declaration) ? literals(declaration.type, checker) : undefined;
  }
  if (ts.isUnionTypeNode(node)) {
    const members = node.types.map((member) => literals(member, checker));
    return members.every((member) => member !== undefined) ? members.flat() : undefined;
  }
  if (ts.isLiteralTypeNode(node) && ts.isStringLiteral(node.literal)) return [node];
  return node.kind === ts.SyntaxKind.UndefinedKeyword ? [] : undefined;
}

function propType(prop: ts.Symbol, checker: ts.TypeChecker) {
  const declaration = prop.declarations?.find(
    (node): node is ts.PropertySignature => isOwn(node) && ts.isPropertySignature(node),
  );
  const node = declaration?.type;
  if (!node) return "";
  const members = literals(node, checker);
  return members ? members.map((member) => member.getText()).join(" | ") : writtenType(node);
}

function defaults(component: ts.Symbol, checker: ts.TypeChecker) {
  let declaration = component.valueDeclaration;
  if (declaration && ts.isVariableDeclaration(declaration)) {
    const wrapped =
      declaration.initializer && ts.isCallExpression(declaration.initializer)
        ? declaration.initializer.arguments[0]
        : undefined;
    if (wrapped) declaration = checker.getSymbolAtLocation(wrapped)?.valueDeclaration;
  }
  const found = new Map<string, string>();
  const written =
    declaration && ts.isVariableDeclaration(declaration) ? declaration.initializer : declaration;
  if (!written || !(ts.isFunctionDeclaration(written) || ts.isArrowFunction(written))) return found;
  const pattern = written.parameters[0]?.name;
  if (!pattern || !ts.isObjectBindingPattern(pattern)) return found;
  for (const { name, propertyName, initializer } of pattern.elements) {
    if (initializer && (ts.isStringLiteral(initializer) || ts.isNumericLiteral(initializer)))
      found.set((propertyName ?? name).getText(), initializer.getText());
  }
  return found;
}

const everywhere = new Set(["className", "ref"]);

function ownProps(types: ts.Type[], checker: ts.TypeChecker) {
  const forms = types
    .flatMap((type) => (type.isUnion() ? type.types : [type]))
    .map((form) =>
      checker
        .getPropertiesOfType(form)
        .filter(
          (prop) =>
            !everywhere.has(prop.name) &&
            prop.declarations?.some(isOwn) &&
            !(checker.getTypeOfSymbol(prop).flags & ts.TypeFlags.Undefined),
        ),
    );
  const isNeeded = (prop: ts.Symbol) => !(prop.flags & ts.SymbolFlags.Optional);
  const needed = forms.map((form) => form.filter(isNeeded).map(({ name }) => name));
  const always = new Set(
    needed[0]?.filter((name) => needed.every((names) => names.includes(name))),
  );
  const rest = needed.map((names) => names.filter((name) => !always.has(name)));
  const alone = new Set(rest.filter(({ length }) => length === 1).flat());
  const isChoice = rest.every((names) => names.some((name) => alone.has(name)));

  const props = new Map<string, Prop>();
  for (const prop of forms.flat()) {
    const { name } = prop;
    const text = propType(prop, checker);
    const known = props.get(name);
    if (known) {
      if (!known.type.split(" | ").includes(text) && known.type !== text)
        known.type += ` | ${text}`;
      continue;
    }
    const need = always.has(name)
      ? "required"
      : isChoice && alone.has(name)
        ? "one of"
        : "optional";
    props.set(name, { name, type: text, need });
  }
  return [...props.values()];
}

const needs = ["required", "one of", "optional"];

function readParts(root: string): Part[] {
  const { config } = ts.readConfigFile(`${root}/tsconfig.json`, ts.sys.readFile);
  const { options } = ts.parseJsonConfigFileContent(config, ts.sys, root);
  const entry = `${root}/src/index.ts`;
  const program = ts.createProgram([entry], { ...options, types: [] });
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(entry);
  const module = source && checker.getSymbolAtLocation(source);
  if (!module) throw new Error(`No exports in ${entry}`);

  return checker.getExportsOfModule(module).flatMap((exported) => {
    const symbol =
      exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
    if (!(symbol.flags & ts.SymbolFlags.Value)) return [];
    const parameters = checker
      .getTypeOfSymbol(symbol)
      .getCallSignatures()
      .toReversed()
      .flatMap((signature) => signature.parameters.slice(0, 1));
    const fallbacks = defaults(symbol, checker);
    const props = ownProps(
      parameters.map((parameter) => checker.getTypeOfSymbol(parameter)),
      checker,
    );
    return {
      name: exported.name,
      props: props
        .map((prop) => ({ ...prop, fallback: fallbacks.get(prop.name) }))
        .sort((a, b) => needs.indexOf(a.need) - needs.indexOf(b.need)),
    };
  });
}

function fence(readme: string, heading: string) {
  const section = readme.split(`\n## ${heading}\n`)[1] ?? "";
  const code = /```\w+\n([\s\S]*?)\n```/.exec(section)?.[1];
  if (!code) throw new Error(`No code under "${heading}" in the README`);
  return code;
}

export function readReference(root: string): Reference {
  const readme = readFileSync(`${root}/README.md`, "utf8");
  const { description } = JSON.parse(readFileSync(`${root}/package.json`, "utf8")) as Reference;
  return {
    description,
    install: fence(readme, "Install"),
    stylesheet: fence(readme, "Use"),
    parts: readParts(root),
  };
}

export function reference(root: string): Plugin {
  const id = "virtual:reference";
  return {
    name: "reference",
    resolveId: (source) => (source === id ? `\0${id}` : undefined),
    load(resolved) {
      if (resolved !== `\0${id}`) return;
      for (const file of readdirSync(`${root}/src`)) this.addWatchFile(`${root}/src/${file}`);
      this.addWatchFile(`${root}/README.md`);
      return `export const reference = ${JSON.stringify(readReference(root))};`;
    },
  };
}
