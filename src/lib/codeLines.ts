export function normalizeCode(code: string): string {
  return code.replace(/\r\n?/g, "\n");
}

export function splitCodeLines(code: string): string[] {
  return normalizeCode(code).split("\n");
}

export function formatCodeWithLineNumbers(code: string): string {
  return splitCodeLines(code)
    .map((line, index) => `${index + 1}: ${line}`)
    .join("\n");
}
