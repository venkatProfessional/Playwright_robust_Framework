# AI Integration Guide

This guide explains how the injected Agentic AI Automation layer integrates with `playwright_aiautomation_framework` without altering any existing working tests, Page Objects, API clients, or global auth setup.

---

## 1. Architecture Alignment
Every AI component maps directly to the existing framework directories:
- **Page Objects**: `ui/pages/*.page.ts` (extending `BasePage`)
- **API Clients**: `api/clients/*.client.ts` (extending `RequestWrapper`)
- **Fixtures**: `fixtures/test.context.ts` (`MyFixtures`)
- **Data & Factories**: `data/*.json`, `data/*.xlsx`, and `data/factories/*.factory.ts`
- **Utilities**: `lib/utils/schema.validator.ts`, `lib/logger.ts`, `lib/screenshot.helper.ts`
- **Specs**: `tests/*.spec.ts` (importing `{ test, expect }` from `../fixtures/test.context`)

---

## 2. CLI Commands (`npm run ai:*`)

| Command | Purpose |
|---|---|
| `npm run ai:gate` | Runs `tsc --noEmit`, ESLint (when installed), `waitForTimeout(` anti-pattern scan, and `npx playwright test --list` |
| `npm run ai:plan -- "<story>"` | Invokes `test-planner` with `AGENTS.md` + `skills/` + `prompts/` |
| `npm run ai:generate -- "<story>"` | Invokes `test-generator` to scaffold tests/POMs matching existing conventions |
| `npm run ai:analyze` | Recursively parses `test-results/results.json` and writes `test-results/failure-analysis-report.md` |
| `npm run ai:heal` | Scans `ui/pages/` for brittle CSS selectors and suggests semantic locators without touching assertions |
| `npm run ai:review` | Invokes `code-reviewer` against `AGENTS.md` |
| `npm run ai:broker -- <role> "<task>"` | Dispatches an agent, updates `tasks/board.md`, writes `.agent-runs/<runId>.json`, and enforces `EvalGate` |

---

## 3. AI Provider Modes (`AI_PROVIDER`)
Set `AI_PROVIDER` in `.env.dev` (or environment variables):
- `none` *(default)*: Zero API keys required; deterministic offline fallback.
- `opencode`: Writes prompt to a temp file and invokes `opencode run --archived --file <tempFile>` (safe on Windows).
- `openai` / `gemini` / `claude` / `openrouter`: Uses the corresponding `*_API_KEY`.
- `local`: Uses `LOCAL_AI_BASE_URL` (e.g. Ollama `http://localhost:11434/v1`).

---

## 4. Safety & Guardrails
- **Secret Redaction**: `lib/logger.ts` redacts `sk-...`, `AIza...`, `Bearer ...`, `ghp_...`, and Slack tokens.
- **No Assertion Weakening**: `agents/self-healing.agent.md` and `lib/ai/self-healer.ts` only suggest locator improvements in `ui/pages/`.
- **Ownership Enforcement**: `.claude/ownership.json` scopes each agent role to its designated directories.
