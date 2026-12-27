import readme from "../../README.md?raw";

function firstFence(language: string) {
  const [, code = ""] = new RegExp(`\`\`\`${language}\n([^]*?)\n\`\`\``).exec(readme) ?? [];
  return code;
}

export const installCode = firstFence("sh");
export const stylesCode = firstFence("css");
