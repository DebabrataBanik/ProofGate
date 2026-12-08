import { useRef } from "react";
import { splitCodeLines } from "../lib/codeLines";

interface CodeEditorProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function CodeEditor({
  id,
  value,
  onChange,
  placeholder,
}: CodeEditorProps) {
  const gutterRef = useRef<HTMLDivElement>(null);
  const lineCount = splitCodeLines(value).length;

  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    if (gutterRef.current) {
      gutterRef.current.scrollTop = e.currentTarget.scrollTop;
    }
  };

  return (
    <div className="flex h-60 overflow-hidden rounded-lg border border-line bg-surface focus-within:border-accent">
      {/* Line number gutter */}
      <div
        ref={gutterRef}
        aria-hidden="true"
        className="select-none overflow-hidden border-r border-line bg-canvas/60 px-2.5 py-3 text-right font-mono text-xs leading-5 text-ink-muted"
      >
        <div className="pb-8">
          {Array.from({ length: lineCount }, (_, idx) => (
            <div key={idx}>{idx + 1}</div>
          ))}
        </div>
      </div>

      {/* Code textarea — wrap="off" guarantees 1 visual line === 1 numbered line */}
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onScroll={handleScroll}
        wrap="off"
        spellCheck={false}
        placeholder={placeholder}
        className="h-full w-full resize-none overflow-auto whitespace-pre bg-transparent p-3 font-mono text-xs leading-5 text-ink focus:outline-none"
      />
    </div>
  );
}
