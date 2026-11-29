import { useState } from "react";
import { Loader2, Sparkles, AlertCircle } from "lucide-react";
import { PRESET_PROBLEMS } from "./data/presets";
import { diagnoseCode } from "./lib/gemini";
import type {
  CodeLanguage,
  ExplanationLanguage,
  TutorResponse,
} from "./types/tutor";
import { ProofGate } from "./components/Proofgate";

const CODE_LANGUAGES: CodeLanguage[] = [
  "Java",
  "JavaScript",
  "TypeScript",
  "C++",
  "Python",
];

export default function App() {
  const [explanationLang, setExplanationLang] =
    useState<ExplanationLanguage>("english");
  const [codeLanguage, setCodeLanguage] = useState<CodeLanguage>("Java");
  const [problemStatement, setProblemStatement] = useState(
    PRESET_PROBLEMS[0].problemStatement,
  );
  const [userCode, setUserCode] = useState(PRESET_PROBLEMS[0].userCode);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TutorResponse | null>(null);

  const handleLoadPreset = (presetId: string) => {
    const preset = PRESET_PROBLEMS.find((p) => p.id === presetId);
    if (!preset) return;
    setCodeLanguage(preset.codeLanguage);
    setProblemStatement(preset.problemStatement);
    setUserCode(preset.userCode);
    setResult(null);
    setError(null);
  };

  const handleDiagnose = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!problemStatement.trim() || !userCode.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await diagnoseCode({
        problemStatement,
        userCode,
        codeLanguage,
        explanationLanguage: explanationLang,
      });
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong calling Gemini.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Top Header */}
      <header className="border-b border-line bg-page px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">ProofGate</h1>
            <p className="text-xs text-ink-muted">
              Socratic Code &amp; DSA Tutor
            </p>
          </div>

          {/* English / Hinglish Toggle */}
          <div className="flex items-center gap-1 rounded-lg border border-line bg-surface p-1 text-sm">
            {(["english", "hinglish"] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setExplanationLang(lang)}
                className={`rounded-md px-3 py-1 font-medium capitalize transition ${
                  explanationLang === lang
                    ? "bg-accent text-white"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {lang === "english" ? "Simple English" : "Hinglish"}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Split-Screen Workspace */}
      <main className="mx-auto grid max-w-6xl gap-6 p-6 lg:grid-cols-2">
        {/* Left Panel: Learner Input */}
        <section className="rounded-xl border border-line bg-page p-5">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-ink-muted">
              Quick Presets:
            </span>
            {PRESET_PROBLEMS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleLoadPreset(preset.id)}
                className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-ink hover:border-accent"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleDiagnose} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-muted">
                Problem Statement
              </label>
              <textarea
                rows={3}
                value={problemStatement}
                onChange={(e) => setProblemStatement(e.target.value)}
                className="w-full rounded-lg border border-line bg-surface p-3 text-sm text-ink focus:border-accent focus:outline-none"
                placeholder="Paste the DSA problem here..."
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-medium text-ink-muted">
                  Your Stuck Code
                </label>
                <select
                  value={codeLanguage}
                  onChange={(e) =>
                    setCodeLanguage(e.target.value as CodeLanguage)
                  }
                  className="rounded-md border border-line bg-surface px-2 py-1 text-xs text-ink"
                >
                  {CODE_LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                rows={11}
                value={userCode}
                onChange={(e) => setUserCode(e.target.value)}
                className="w-full rounded-lg border border-line bg-surface p-3 font-mono text-xs text-ink focus:border-accent focus:outline-none"
                placeholder="Paste your broken or stuck attempt..."
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white transition hover:bg-accent-strong disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Diagnosing your logic...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Diagnose My Mistake
                </>
              )}
            </button>
          </form>
        </section>

        {/* Right Panel: Diagnosis & Proof Gate */}
        <section className="rounded-xl border border-line bg-page p-5">
          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-soft p-4 text-sm text-danger">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          {!result && !loading && !error && (
            <div className="flex h-full flex-col items-center justify-center text-center text-ink-muted">
              <p className="text-sm font-medium text-ink">Ready to diagnose</p>
              <p className="mt-1 max-w-sm text-xs">
                Pick a preset or paste your stuck code on the left, then click{" "}
                <strong className="text-ink">Diagnose My Mistake</strong>.
              </p>
            </div>
          )}

          {result && (
            <div className="space-y-4">
              <div className="rounded-lg border border-line bg-surface p-4">
                <span className="inline-block rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent">
                  {result.conceptName}
                </span>
                <h2 className="mt-2 text-base font-semibold text-ink">
                  {result.misconceptionTitle}
                </h2>
                <pre className="mt-3 overflow-x-auto rounded-md border border-line bg-canvas p-3 font-mono text-xs text-ink">
                  {result.problematicSnippet}
                </pre>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                  {result.explanation}
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-lg border border-line bg-edited-soft p-3 text-xs text-edited">
                <ProofGate
                  key={result.misconceptionTitle}
                  result={result}
                  onProven={(concept) => console.log("Proven:", concept)}
                />
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
