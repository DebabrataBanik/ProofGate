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

- **`npm test`** — Runs offline/mock schema, anti-spoiler, and error-handling tests (0 API calls).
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

## v2 Roadmap & Future Enhancements

Several improvements identified during MVP testing are scoped for post-hackathon iteration:

- **Free-Text Written Explanations & Logic Prompts:** Upgrade the Proof Gate beyond MCQs to include open-ended trace walkthroughs and short logic-explanation prompts graded by a secondary Gemini evaluation turn.
- **Interactive "Re-Trace with Custom Input":** Allow learners to supply their own failing test case to regenerate the step-by-step variable trace table on demand.
- **Strict Forward-Only State Machine:** Enforce strict step gating across the stepper with a dedicated read-only review mode after unlocking.
- **Related Practice & References:** Suggest 2–3 similar DSA problems and pattern references upon unlocking the solution so learners can immediately reinforce the concept.
- **Full Responsive & Accessible UI Revamp:** Rebuild the interface for full responsiveness across mobile, tablet, and desktop viewports, with deeper accessibility polish and dedicated UI states for every loading, success, and error scenario.
- **Session Persistence & Learning Analytics:** Persist in-progress diagnoses and trace tables so a page refresh doesn't lose active work, and expand `localStorage` Revision Cards into a full analytics dashboard tracking weak patterns and pass rates over time.
- **Adaptive Multi-Turn Follow-Up Chat:** Use the Gemini Interactions API (`store: true` with `previous_interaction_id`) for contextual follow-up Q&A on the learner's bug.

## License

This project is licensed under the [MIT License](LICENSE).

## Author

Built by **Debabrata K Banik** - [GitHub](https://github.com/DebabrataBanik)
