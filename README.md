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

## Tech Stack

- React + TypeScript + Vite
- Tailwind CSS v4
- Google Gemini API (`@google/genai`) with structured JSON outputs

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
| **Performance**    | **98**        | FCP `0.9s`, LCP `0.9s`, Speed Index `0.9s`, TBT `0 ms`, CLS `0` |
| **Accessibility**  | **95**        | Accessible labels on language and preset dropdowns              |
| **Best Practices** | **100**       | Zero console errors or deprecated APIs                          |
| **SEO**            | **100**       | Valid `robots.txt`, canonical URL, and Open Graph metadata      |

### Live Gemini API Latency

Across the 3 built-in presets (_Binary Search_, _Sliding Window_, _Two Sum_) using structured JSON output (`gemini-3.5-flash-lite` with fallback to `gemini-3.1-flash-lite`):

- **Observed response times:** `3.7s`, `4.3s`, and `3.8s`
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

3. Create a `.env.local` file in the root folder and add your Gemini API key:

   ```bash
   VITE_GEMINI_API_KEY=your_api_key_here
   VITE_USE_MOCK=false   # use true for UI/offline mock mode
   ```

4. Start the dev server:

   ```bash
   npm run dev
   ```

5. Run tests & build:

   ```bash
   npm test          # Offline Vitest checks (0 API calls)
   npm run eval      # Live Gemini prompt evaluations
   npm run build     # Production build
   ```

## Post-MVP Improvements (Shipped)

- **Locked Stepper & Modular Right Panel:** Refactored the Proof Gate flow into modular components with forward-only step locking so learners cannot bypass verification checks.
- **Honest Failure Modes & Multi-Bug Reporting:** Added an `unverifiable` status for incomplete snippets, secondary bug tracking (`additionalIssues`), and runtime schema validation (`isValidTutorResponse`) before rendering model output.
- **Synced Line Numbers:** Shared line-numbering utility between the code editor gutter and prompt builder so AI line references stay aligned with the editor.
- **Topics & Practice Suggestions:** Added platform-agnostic related concepts and follow-up problem names to the unlocked solution view and `localStorage` Proven Drawer (deliberately omitting generated URLs to avoid dead links).
- **Resilient Error Handling & Offline Fallback:** Added HTTP status error classification, disabled hidden SDK retries, and wired an offline sample walkthrough fallback into `ErrorCard` when live API calls fail or hit rate limits.
- **Unit Tests:** Added offline Vitest unit tests covering runtime schema validation and error classification alongside opt-in live prompt evals.

## Known Limitations & Future Enhancements

ProofGate is intentionally scoped as a lightweight client-side DSA tutor without a backend execution sandbox:

- **Responsive & Accessible UI Revamp (Next Up):** Refine layouts across mobile, tablet, and desktop viewports with deeper keyboard navigation, ARIA, and Lighthouse accessibility polish.
- **Sandboxed Code Execution:** LLMs can occasionally mis-trace complex loops or nested state without executing code; true 100% trace accuracy would require a sandboxed runner backend.
- **Server-Side API Proxy:** Currently deployed as a client-only free-tier demo using HTTP referrer restrictions and an offline sample fallback; a multi-user production deployment would proxy Gemini calls through a backend service with persistent rate limiting.
- **Deeper Socratic Interactions:** Future iterations could expand beyond MCQs into graded free-text explanations, custom-input re-tracing, and multi-turn follow-up Q&A.

## License

This project is licensed under the [MIT License](LICENSE).

## Author

Built by **Debabrata K Banik** - [GitHub](https://github.com/DebabrataBanik)
