# ProofGate - Socratic Code & DSA Tutor

Most AI tools hand you the full answer the second you get stuck. You copy it, move on, and forget it a week later.

**ProofGate does the opposite.** When you paste a coding problem and your broken attempt, it pinpoints the exact mistake in your thinking, explains just that concept (in **Simple English** or **Hinglish**), and locks the final solution behind a quick 2-question **Proof Gate**. Once you prove you understand the bug, the optimal solution unlocks and the concept is saved to your local progress tracker.

_Built for the Homingo Hackathon (Edition 01) - LLM Apps Track._

## How It Works

1. **Paste or Pick a Preset:** Enter any DSA problem + your stuck code, or click a built-in example.
2. **Get a Diagnosis:** ProofGate highlights the exact logical flaw without spoiling the full code.
3. **Pass the Proof Gate:** Answer 2 quick verification questions (dry-run trace + 1-line fix).
4. **Unlock & Track:** Unlock the optimal solution and mark the concept as **Proven**.

## Tech Stack

- React + TypeScript + Vite
- Tailwind CSS v4
- Google Gemini API (`@google/genai`) with structured JSON outputs

## Local Setup

1. Clone the repository:
   ```bash
   git clone [https://github.com/](https://github.com/)<your-username>/proofgate.git
   cd proofgate
   ```
2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a .env.local file in the root folder and add your Gemini API key:

   ```
   VITE_GEMINI_API_KEY=your_api_key_here
   ```

4. Start the dev server:

   ```bash
   npm run dev
   ```
