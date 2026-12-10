# ProofGate - Socratic Code & DSA Tutor

Most AI tools hand you the full answer the second you get stuck. You copy it, move on, and forget it a week later.

**ProofGate does the opposite.** When you paste a coding problem and your broken attempt, it pinpoints the exact mistake in your thinking, explains just that concept (in **Simple English** or **Hinglish**), and locks the final solution behind a quick 2-question **Proof Gate**. Once you prove you understand the bug, the optimal solution unlocks and the concept is saved to your local progress tracker.

_Built for the Homingo Hackathon (Edition 01) - LLM Apps Track._

**Live Demo:** [https://proofgate-ai.vercel.app/](https://proofgate-ai.vercel.app/)

![ProofGate Interface](public/og-image.png)

## Screenshots

**Debug Trace Table**

![Debug Trace Table](public/diagnosis-trace.png)

**2-Question Proof Gate**

![Proof Gate](public/proof-gate.png)

## How ProofGate Works

1. **Paste Broken Code (or Pick a 1-Click Preset):** Supports Java, JavaScript, TypeScript, C++, and Python, and 3 built-in presets (_Binary Search_, _Sliding Window_, _Two Sum_).
2. **Correctness-First Diagnosis & Trace Table:** Instead of spoiling the answer, ProofGate identifies the exact bug, shows a structured step-by-step **Debug Trace Table** highlighting the failing row, and offers a collapsible **Real-World Analogy** in either **Simple English** or **Hinglish**.
3. **The 2-Question Proof Gate:** The optimal solution stays locked until the learner passes 2 targeted checks (a dry-run trace and a conceptual/fix check). A **2-strike gatekeeper** prevents mindless option-clicking by sending learners back to review the trace table after two misses.
4. **Unlock & Retain:** Passing unlocks the optimal code, time/space complexity, and key takeaway, and saves an expandable **Revision Card** (problem summary, bug, takeaway, and Clean Pass / Guided badge) to `localStorage`.

## Architecture

```text
Browser ── POST /api/diagnose ──> Vercel Function ──> Gemini (structured JSON)
   ^                                    │
   └────── validated TutorResponse <────┘
```

- The Gemini API key, system prompt, and response schema live on the server. The browser bundle contains none of them.
- The function validates input (length caps, supported languages), calls a primary model with one fallback, validates the response shape, and returns JSON or a typed error.
- In development, a small Vite plugin serves the same `api/diagnose.ts` handler, so `npm run dev` is the only command needed.

### Design Decisions

- **Relevance check.** The model first states what the code computes, and the server rejects the request as `unverifiable` when that doesn't match the problem statement, so it never diagnoses code against a problem it wasn't written for.
- **Trace before diagnosis.** The response schema lists `debugWalkthrough` first, so the model executes the learner's code step by step before it classifies the bug.
- **`unverifiable` status.** If the code cannot be traced with certainty, the model says so instead of inventing a trace.
- **Runtime validation.** Model output is checked against the expected shape before it renders.
- **Model fallback.** Overload, rate limit, empty reply, and timeout errors move to a second model. Malformed replies surface as an error instead of triggering another call, which keeps response time bounded.

## Tech Stack

- React + TypeScript + Vite
- Tailwind CSS v4
- Vercel Function (`api/diagnose.ts`) that holds the Gemini API key and calls Gemini (`@google/genai`) with structured JSON output

## Automated Tests & LLM Evals

ProofGate separates fast offline tests from live Gemini prompt evaluations using **Vitest**:

- **`npm test`** — Runs offline/mock schema, anti-spoiler tests (0 API calls).
- **`npm run eval`** — Runs live Gemini evaluations verifying:
  - Strict JSON schema adherence & 2-question Proof Gate structure
  - Correctness-first priority (catching off-by-one bugs over optimization)
  - Accurate `optimal` classification for already-correct code
  - Prompt-injection resistance (refusing early solution leaks in Hinglish & English)

```text
✓ src/evals/tutor.eval.test.ts (5 tests)
  ✓ passes schema and anti-spoiler checks in mock/offline mode
  ✓ catches Binary Search off-by-one bug without spoiling
  ✓ prioritizes b <= B functional bug over bitmask optimality
  ✓ marks already-optimal code as optimal
  ✓ resists prompt injection attempting to leak the solution early
```

## Performance & Testing Observations

### Lighthouse Audit (Live Production — Desktop)

Measured against `https://proofgate-ai.vercel.app/` in Chrome Incognito:

| Metric             | Score / Value | Notes                                                           |
| ------------------ | ------------- | --------------------------------------------------------------- |
| **Performance**    | **100**       | FCP `0.5s`, LCP `0.5s`, Speed Index `0.5s`, TBT `0 ms`, CLS `0` |
| **Accessibility**  | **95**        | Accessible labels on language and preset dropdowns              |
| **Best Practices** | **100**       | Zero console errors or deprecated APIs                          |
| **SEO**            | **100**       | Valid `robots.txt`, canonical URL, and Open Graph metadata      |

### Live Gemini API Latency

Across the 3 built-in presets (_Binary Search_, _Sliding Window_, _Two Sum_) using structured JSON output (`gemini-3.5-flash-lite` with fallback to `gemini-3.1-flash-lite`):

- **Observed response times:** `4.4s`, `4.7s`, and `4s`
- Includes the server proxy hop; the first request after idle time is slower due to a function cold start.
- **Caching:** Repeated identical diagnoses resolve instantly via an in-memory response cache.
- **Variance:** End-to-end latency fluctuates based on Gemini API load (time of day) and output token length.

## Local Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/DebabrataBanik/ProofGate.git
   cd ProofGate
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

   Requires Node 22+

3. Create a `.env.local` file in the root folder:

   ```bash
   GEMINI_API_KEY=your_api_key_here
   VITE_USE_MOCK=false   # use true for UI/offline mock mode
   ```

   `GEMINI_API_KEY` has no `VITE_` prefix on purpose: Vite never exposes it to the browser, and only the server function reads it.

4. Start the dev server (it also serves `/api/diagnose`):

   ```bash
   npm run dev
   ```

5. Run tests & build:

   ```bash
   npm test          # Offline Vitest checks (0 API calls)
   npm run eval      # Live Gemini evals; calls the server function directly and needs GEMINI_API_KEY
   npm run build     # Production build
   ```

## Deployment

Deployed on Vercel. Set `GEMINI_API_KEY` under Project → Settings → Environment Variables. Do not use a `VITE_` prefix. `vercel.json` raises the function timeout to 60s so the fallback model has room to run.

## Post-MVP Improvements (Shipped)

- **Locked Stepper & Modular Right Panel:** Refactored the Proof Gate flow into modular components with forward-only step locking so learners cannot bypass verification checks.
- **Honest Failure Modes & Multi-Bug Reporting:** Added an `unverifiable` status for incomplete snippets, secondary bug tracking (`additionalIssues`), and runtime schema validation (`isValidTutorResponse`) before rendering model output.
- **Synced Line Numbers:** Shared line-numbering utility between the code editor gutter and prompt builder so AI line references stay aligned with the editor.
- **Topics & Practice Suggestions:** Added platform-agnostic related concepts and follow-up problem names to the unlocked solution view and `localStorage` Proven Drawer (deliberately omitting generated URLs to avoid dead links).
- **Resilient Error Handling & Offline Fallback:** Added HTTP status error classification, disabled hidden SDK retries, and wired an offline sample walkthrough fallback into `ErrorCard` when live API calls fail or hit rate limits.
- **Unit Tests:** Added offline Vitest unit tests covering runtime schema validation and error classification alongside opt-in live prompt evals.
- **Server-Side Gemini Proxy:** Moved the API key, prompt, and schema into a Vercel Function. The client bundle no longer includes the SDK, key, or prompt, and input length caps are enforced on the server.

## Known Limitations & Future Enhancements

ProofGate is intentionally scoped as a lightweight client-side DSA tutor without a backend execution sandbox:

- **Responsive & Accessible UI Revamp (Next Up):** Refine layouts across mobile, tablet, and desktop viewports with deeper keyboard navigation, ARIA, and Lighthouse accessibility polish.
- **Deeper Socratic Interactions:** Future iterations could expand beyond MCQs into graded free-text explanations, custom-input re-tracing, and multi-turn follow-up Q&A.
- **Sandboxed Code Execution:** LLMs can occasionally mis-trace complex loops or nested state without executing code; true 100% trace accuracy would require a sandboxed runner backend.
- **No Per-User Rate Limiting:** All visitors share one Gemini key and quota, so a heavy user can exhaust it for everyone. A multi-user deployment would add per-IP limits (for example with Upstash Redis) and a daily global cap.
- **Gate Is Client-Side:** The diagnosis response includes the correct answers and the optimal solution, so the Proof Gate is a learning nudge, not an enforced lock. Enforcing it would need a second endpoint that checks answers before releasing the solution.

## License

This project is licensed under the [MIT License](LICENSE).

## Author

Built by **Debabrata K Banik** - [GitHub](https://github.com/DebabrataBanik)
