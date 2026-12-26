# Agents, Prompts, Skills & Tools Explanation

This document explains how the AI layer works, the difference between **Agents**, **Prompts**, **Skills**, and **Tools**, which provider models are supported, and what actually writes files to disk.

---

## 1. Agents vs. Prompts vs. Skills vs. Tools

| Concept | Location in Repo | Analogy | Role in the System |
|---|---|---|---|
| **Agent** | `agents/*.agent.md` | A team specialist (QA Planner, SDET, Reviewer) | Defines **who** the AI is, what rules it must obey, and what output format it produces. |
| **Prompt** | `prompts/*.v1.md` | A task checklist / SOP | Defines **how** to perform a specific recurring task (e.g., creating a Page Object or test from a story). |
| **Skill** | `skills/*.skill.md` | A pocket reference card | Focused coding standard loaded only when relevant (e.g., `pages.skill.md` only when writing POMs). |
| **Tool / Engine** | `lib/ai/*.ts` & `opencode` | Hands & quality inspector | Executable TypeScript scripts (`cli.ts`, `eval-gate.ts`, `failure-analyzer.ts`) or IDE/CLI file-editing tools. |

---

## 2. All 8 Agents (`agents/*.agent.md`)

| Agent File | Role | Primary Scope (`.claude/ownership.json`) |
|---|---|---|
| `orchestrator.agent.md` | Coordinates multi-step workflows, delegates to specialists, and enforces `EvalGate`. | `tasks/**`, `.agent-runs/**`, `AGENTS.md` |
| `test-planner.agent.md` | Converts user stories into atomic test plans and reuse maps (`ui/pages/`, `api/clients/`, `fixtures/`). | `tasks/**`, `tests/**`, `documenations/**` |
| `test-generator.agent.md` | Writes strict TypeScript tests, Page Objects, factories, and fixture wiring. | `ui/**`, `fixtures/**`, `data/**`, `tests/**` |
| `playwright-executor.agent.md` | Runs Playwright suites (`--list`, `test`, `--reporter=line,allure-playwright`) and checks `results.json`. | `test-results/**`, `playwright-report/**`, `allure-results/**` |
| `failure-analyzer.agent.md` | Parses `test-results/results.json` and classifies failures into 4 categories in `failure-analysis-report.md`. | `test-results/**` |
| `self-healing.agent.md` | Repairs drifted UI locators in `ui/pages/` only. **Strictly forbidden** from weakening test assertions. | `ui/**` |
| `api-testing.agent.md` | Builds `RequestWrapper` API clients and Zod schema validation tests. | `api/clients/**`, `lib/utils/schema.validator.ts`, `data/**`, `tests/**` |
| `code-reviewer.agent.md` | Reviews changes against `AGENTS.md`, `skills/*.skill.md`, and `EvalGate`. | `AGENTS.md`, `skills/**`, `ui/**`, `api/clients/**`, `fixtures/**`, `tests/**` |

---

## 3. All 6 Reusable Prompts (`prompts/*.v1.md`)

| Prompt File | Invoked When... | Target Folder |
|---|---|---|
| `onboarding.v1.md` | Onboarding an AI agent to the repo | Whole repository |
| `new-page-object.v1.md` | Creating a new Page Object extending `BasePage` | `ui/pages/` |
| `add-fixture.v1.md` | Wiring a new Page Object or API client into `MyFixtures` | `fixtures/test.context.ts` |
| `new-api-state-builder.v1.md` | Creating an API client/state builder extending `RequestWrapper` | `api/clients/` |
| `new-test-from-story.v1.md` | Creating a new atomic, parallel-safe spec from a user story | `tests/` |
| `refactor-to-web-first.v1.md` | Replacing `waitForTimeout()` or manual checks with web-first assertions | `ui/pages/`, `tests/` |

---

## 4. Which CLI Command Invokes Which Agent, Skills, and Prompt?

In `lib/ai/cli.ts`:
- `npm run ai:plan` -> `runAgent({ role: 'test-planner', skills: ['atomic-tests', 'fixtures'], promptTemplate: 'new-test-from-story' })`
- `npm run ai:generate` -> `runAgent({ role: 'test-generator', skills: ['pages', 'fixtures', 'assertions', 'atomic-tests', 'datafactory'], promptTemplate: 'new-test-from-story' })`
- `npm run ai:review` -> `runAgent({ role: 'code-reviewer', skills: ['assertions', 'pages', 'atomic-tests'] })`
- `npm run ai:broker -- <role> "<task>"` -> `dispatchBrokerTask()` in `lib/ai/core-broker.ts`, which calls `runAgent({ role, task })`, runs `runEvalGate()`, updates `tasks/board.md`, and logs to `.agent-runs/`.

How information flows between them:
`lib/ai/agent-runner.ts` (`buildAgentContext`) concatenates `AGENTS.md` + `agents/<role>.agent.md` + `skills/*.skill.md` + `prompts/*.v1.md` into a single `systemPrompt` and passes your task as `userPrompt` to `invokeAI()`.

---

## 5. Model & Provider Configuration (`lib/ai/ai-provider.ts`)
Controlled by `AI_PROVIDER` in `.env.dev`:
- `none` *(default)*: Offline deterministic fallback (returns `[Offline Fallback | provider=none]` with a prompt preview). Zero API keys needed.
- `opencode`: Writes prompt to `os.tmpdir()/pw-ai-prompt-<timestamp>.md` and runs `opencode run --archived --file <tempFile>` (with optional `OPENCODE_MODEL`).
- `openai`: `OPENAI_API_KEY` (`gpt-4o-mini` default).
- `gemini`: `GEMINI_API_KEY` (`gemini-2.5-flash` default).
- `claude`: `ANTHROPIC_API_KEY` (`claude-3-5-sonnet-latest` default).
- `openrouter`: `OPENROUTER_API_KEY` (`openai/gpt-4o-mini` default).
- `local`: Ollama / OpenAI-compatible server at `LOCAL_AI_BASE_URL` (default `http://localhost:11434/v1`).

---

## 6. Does AI Write Files Directly, or Only Suggest Code?
- **Framework CLI (`npm run ai:plan`, `ai:generate`, `ai:review`)**: **Only suggests/prints code** to stdout (`console.log(res.response.content)`). It does **not** write `.ts` files to `ui/`, `fixtures/`, or `tests/`.
- **`npm run ai:broker`**: Writes task status to `tasks/board.md` and JSON logs to `.agent-runs/`, and runs `EvalGate`, but still delegates the AI call to `runAgent()` (which returns text).
- **`npm run ai:analyze`**: Writes `test-results/failure-analysis-report.md` deterministically (no LLM needed).
- **`npm run ai:heal`**: Prints CSS-to-semantic locator suggestions to stdout; does **not** edit files automatically.
- **Final File-Writing Component**: When you run **OpenCode** (`opencode` CLI/TUI) or **Claude Code** interactively, the coding agent's built-in file-edit/write tools perform the actual file creation and edits on disk, and `.claude/hooks/eval-gate-hook.mjs` (or `npm run ai:gate`) validates the result.
