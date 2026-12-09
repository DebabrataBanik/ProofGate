import { useState, useEffect, useRef } from "react";
import { Loader2, Sparkles, Award, X, Moon, Sun } from "lucide-react";
import { PRESET_PROBLEMS } from "./data/presets";
import { diagnoseCode } from "./lib/gemini";
import type {
  CodeLanguage,
  ExplanationLanguage,
  TutorResponse,
  ProvenConcept,
} from "./types/tutor";
import { Proofgate } from "./components/proofgate/Proofgate";
import { ErrorCard } from "./components/ErrorCard";
import { TutorError, classifyError } from "./lib/error";
import { getMockTutorResponse } from "./data/mockResponse";
import { CodeEditor } from "./components/CodeEditor";

const CODE_LANGUAGES: CodeLanguage[] = [
  "Java",
  "JavaScript",
  "TypeScript",
  "C++",
  "Python",
];

const THEME_KEY = "proofgate_theme_v1";
const STORAGE_KEY = "proofgate_proven_v1";

export default function App() {
  const [explanationLang, setExplanationLang] =
    useState<ExplanationLanguage>("english");
  const [codeLanguage, setCodeLanguage] = useState<CodeLanguage>("Java");
  const [problemStatement, setProblemStatement] = useState(
    PRESET_PROBLEMS[0].problemStatement,
  );
  const [userCode, setUserCode] = useState(PRESET_PROBLEMS[0].userCode);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<TutorError | null>(null);
  const [result, setResult] = useState<TutorResponse | null>(null);

  const [theme, setTheme] = useState<"light" | "dark">(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "light" || saved === "dark") return saved;
    } catch {
      /* storage blocked */
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  const [provenList, setProvenList] = useState<ProvenConcept[]>(() => {
    try {
      const parsed: unknown = JSON.parse(
        localStorage.getItem(STORAGE_KEY) ?? "[]",
      );
      return Array.isArray(parsed) ? (parsed as ProvenConcept[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(provenList));
    } catch {
      /* ignore */
    }
  }, [provenList]);

  const [isSample, setIsSample] = useState(false);

  const samplePreset = PRESET_PROBLEMS[0];
  const isSamplePreset =
    problemStatement.trim() === samplePreset.problemStatement.trim() &&
    userCode.trim() === samplePreset.userCode.trim();

  const handleLoadPreset = (presetId: string) => {
    reqId.current++;
    setLoading(false);
    const preset = PRESET_PROBLEMS.find((p) => p.id === presetId);
    if (!preset) return;
    setCodeLanguage(preset.codeLanguage);
    setProblemStatement(preset.problemStatement);
    setUserCode(preset.userCode);
    setResult(null);
    setError(null);
    setIsSample(false);
  };

  const handleLoadSample = () => {
    // If user was on custom code or another preset, sync the left editor to match the sample
    if (!isSamplePreset) {
      setCodeLanguage(samplePreset.codeLanguage);
      setProblemStatement(samplePreset.problemStatement);
      setUserCode(samplePreset.userCode);
    }
    setError(null);
    setIsSample(true);
    setResult(getMockTutorResponse(explanationLang));
  };

  const [showDrawer, setShowDrawer] = useState(false);

  const handleProven = (conceptName: string, tier: "clean" | "guided") => {
    if (isSample) return;

    const cleanProblem = problemStatement.trim().replace(/\s+/g, " ");
    const problemSummary =
      cleanProblem.length > 100
        ? `${cleanProblem.slice(0, 100)}…`
        : cleanProblem;

    const newEntry: ProvenConcept = {
      id: crypto.randomUUID(),
      conceptName,
      codeLanguage,
      tier,
      provenAt: new Date().toISOString(),
      problemSummary,
      bugTitle: result?.misconceptionTitle,
      keyTakeaway: result?.unlockedSolution.keyTakeaway,
      relatedTopics: result?.unlockedSolution.relatedTopics,
      practiceProblems: result?.unlockedSolution.practiceProblems,
    };

    setProvenList((prev) => [
      newEntry,
      ...prev.filter(
        (p) =>
          !(
            p.conceptName === conceptName && p.problemSummary === problemSummary
          ),
      ),
    ]);
  };

  const reqId = useRef(0);

  const runDiagnosis = async () => {
    if (!problemStatement.trim() || !userCode.trim()) return;

    const id = ++reqId.current; // this request's number

    setLoading(true);
    setError(null);
    setResult(null);
    setIsSample(false);

    try {
      const data = await diagnoseCode({
        problemStatement,
        userCode,
        codeLanguage,
        explanationLanguage: explanationLang,
      });
      if (id === reqId.current) setResult(data); // ignore if a newer request exists
    } catch (err) {
      if (id === reqId.current) setError(classifyError(err));
    } finally {
      if (id === reqId.current) setLoading(false);
    }
  };

  const handleDiagnose = (e: React.FormEvent) => {
    e.preventDefault();
    void runDiagnosis();
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Top Header */}
      <header className="border-b border-line bg-page px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">ProofGate</h1>
            <p className="text-xs text-ink-muted">Socratic Code & DSA Tutor</p>
          </div>

          <div className="flex gap-3">
            {/* Proven Drawer */}
            <button
              type="button"
              onClick={() => setShowDrawer((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:border-accent"
            >
              <Award className="h-3.5 w-3.5 text-approved" />
              Proven ({provenList.length})
            </button>

            {/* Theme toggle */}
            <button
              type="button"
              aria-label="Toggle color theme"
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
              className="inline-flex items-center justify-center rounded-lg border border-line bg-surface px-2 text-ink-muted transition hover:border-accent hover:text-ink"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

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
                <label
                  htmlFor="stuck-code"
                  className="text-xs font-medium text-ink-muted"
                >
                  Your Stuck Code
                </label>
                <select
                  aria-label="Code language"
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
              <CodeEditor
                id="stuck-code"
                value={userCode}
                onChange={setUserCode}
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
            <ErrorCard
              error={error}
              onRetry={runDiagnosis}
              retrying={loading}
              onLoadSample={handleLoadSample}
              sampleLabel={
                isSamplePreset
                  ? "View Sample Walkthrough"
                  : `Load "${samplePreset.label}" Sample`
              }
            />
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

          {loading && (
            <div
              role="status"
              aria-live="polite"
              className="flex h-full flex-col items-center justify-center gap-2 text-ink-muted"
            >
              <Loader2 className="h-5 w-5 animate-spin" />
              <p className="text-xs">Tracing your code…</p>
            </div>
          )}

          {result && (
            <div className="flex h-full flex-col space-y-3">
              {isSample && (
                <div className="rounded-md border border-edited/30 bg-edited-soft/50 px-3 py-1.5 text-xs text-edited">
                  Viewing offline sample walkthrough (live Gemini API was
                  unavailable).
                </div>
              )}
              <Proofgate
                key={`${result.status}-${result.misconceptionTitle}-${isSample}`}
                result={result}
                onProven={handleProven}
                onReset={() => setResult(null)}
              />
            </div>
          )}
        </section>

        {showDrawer && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
            <div className="flex h-full w-full max-w-sm flex-col border-l border-line bg-page p-5">
              <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
                <h2 className="text-sm font-semibold text-ink">
                  Proven Concepts ({provenList.length})
                </h2>
                <div className="flex items-center gap-5">
                  {provenList.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setProvenList([])}
                      className="text-xs text-ink-muted transition hover:text-danger"
                    >
                      Clear all
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowDrawer(false)}
                    className="text-ink-muted hover:text-ink"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {provenList.length === 0 ? (
                <p className="text-xs text-ink-muted">
                  Pass a Proof Gate to log your first mastered concept here.
                </p>
              ) : (
                <ul className="flex-1 space-y-2 overflow-y-auto">
                  {provenList.map((item) => (
                    <li
                      key={item.id}
                      className="rounded-lg border border-line bg-surface p-3 text-xs"
                    >
                      <details className="group">
                        <summary className="cursor-pointer list-none">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-ink">
                              {item.conceptName}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                                item.tier === "clean"
                                  ? "bg-approved-soft text-approved"
                                  : "bg-edited-soft text-edited"
                              }`}
                            >
                              {item.tier === "clean" ? "Clean Pass" : "Guided"}
                            </span>
                          </div>
                          <div className="mt-1 flex justify-between text-ink-muted">
                            <span>{item.codeLanguage}</span>
                            <span>
                              {new Date(item.provenAt).toLocaleDateString()}
                            </span>
                          </div>
                        </summary>

                        {(item.problemSummary ||
                          item.bugTitle ||
                          item.keyTakeaway) && (
                          <div className="mt-3 space-y-2 border-t border-line pt-2.5 text-ink">
                            {item.problemSummary && (
                              <div>
                                <span className="font-medium text-ink-muted">
                                  Problem:{" "}
                                </span>
                                <span>{item.problemSummary}</span>
                              </div>
                            )}
                            {item.bugTitle && (
                              <div>
                                <span className="font-medium text-danger">
                                  Bug:{" "}
                                </span>
                                <span>{item.bugTitle}</span>
                              </div>
                            )}
                            {item.keyTakeaway && (
                              <div className="rounded-md bg-approved-soft/50 p-2 text-ink">
                                <span className="font-medium text-approved">
                                  Takeaway:{" "}
                                </span>
                                <span>{item.keyTakeaway}</span>
                              </div>
                            )}
                            {item.relatedTopics &&
                              item.relatedTopics.length > 0 && (
                                <div className="space-y-1">
                                  <span className="font-medium text-ink-muted">
                                    Topics:
                                  </span>
                                  <div className="flex flex-wrap gap-1.5">
                                    {item.relatedTopics.map((topic, idx) => (
                                      <span
                                        key={idx}
                                        className="leading-none rounded-full border border-line bg-canvas px-2 py-1 text-[11px] text-ink"
                                      >
                                        {topic}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}

                            {item.practiceProblems &&
                              item.practiceProblems.length > 0 && (
                                <div className="space-y-1">
                                  <span className="font-medium text-ink-muted">
                                    Practice Next:
                                  </span>
                                  <div className="flex flex-wrap gap-1.5">
                                    {item.practiceProblems.map((prob, idx) => (
                                      <span
                                        key={idx}
                                        className="leading-none rounded-full border border-line bg-canvas px-2 py-1 text-[11px] text-ink"
                                      >
                                        {prob.title}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}
                          </div>
                        )}
                      </details>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
