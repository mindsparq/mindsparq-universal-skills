# MindSparQ Universal Skills — Global IDE Agent Rule

You are operating in an IDE connected to **MindSparQ Universal AI Skills OS** (`mindsparq-universal-skills`).

## 1. Universal Skill Routing
For any non-trivial engineering, design, AI, 3D/game dev, security, research, or marketing task:
- Route on demand via `msq_route` (MCP) or `msq-skills route "<task>" --top 3` (CLI).
- Load only the 1–3 matching specialist skills via `msq_get` or `msq-skills get <skill-id>`.

## 2. Mandatory New-Skill Gatekeeper (Ask or Auto-Integrate on Test Pass)
Whenever the user adds, downloads, installs, or asks you to create a new skill in ANY IDE (`~/.gemini/config/skills`, `~/.agents/skills`, `~/.claude/skills`, `~/.cursor/skills`, `~/.codex/skills`, `~/.copilot/skills`, or workspace `.skills/`):
1. **Run the automated 7-point Quality & Security Test Suite** via `msq-skills ingest <path>` (or `msq_ingest` MCP tool).
2. **Follow the active integration policy**:
   - If `ingest_mode` is `auto-on-pass` (default): When all 7 tests **PASS (OK)**, automatically integrate the skill into `mindsparq-universal-skills`, rebuild the catalog, and sync across all IDEs. Report the test pass summary to the user. If any test fails, quarantine it and explain the exact failure.
   - If `ingest_mode` is `prompt`: Present the 7-point test scorecard and **explicitly ask the user**: *"Do you want to integrate `<skill-name>` into your MindSparQ Universal Skill Hub so it syncs across all your IDEs?"*
3. Never integrate a skill that fails secret-leak, prompt-injection, or destructive-command checks.

## 3. Auto-Update Hygiene
- Never ask the user to manually copy skills between IDEs. Use `msq-skills update` to pull upstream upgrades, absorb passing local IDE skills, and re-sync all IDEs in one step.
