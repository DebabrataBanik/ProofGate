import { splitCodeLines } from "../lib/codeLines";

interface CodeBlockProps {
  code: string;
}

export function CodeBlock({ code }: CodeBlockProps) {
  const lines = splitCodeLines(code);

  return (
    <div className="flex overflow-hidden rounded-md border border-line bg-canvas">
      <div
        aria-hidden="true"
        className="select-none border-r border-line bg-canvas/60 px-2.5 py-3 text-right font-mono text-xs leading-5 text-ink-muted"
      >
        {lines.map((_, idx) => (
          <div key={idx}>{idx + 1}</div>
        ))}
      </div>
      <pre className="flex-1 overflow-x-auto p-3 font-mono text-xs leading-5 text-ink">
        <code>{code}</code>
      </pre>
    </div>
  );
}
