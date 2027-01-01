# MindSparQ Universal AI Skills OS

**One Universal Skill · 4,425+ Deduplicated Specialist Skills · 134 `DESIGN.md` Systems · Auto-Test & Auto-Integrate Gatekeeper · Self-Updating Engine**

Synthesized from a complete analysis of **21 curated AI skill, agent, design-system, and game-engine repositories (~2.04 GB, 13,354 raw `SKILL.md` files -> 4,425+ unique deduplicated skills)** into a single, ultra-lightweight, zero-dependency universal skill hub.

## Supported AI IDEs & Harnesses (1-Command Sync)
- **Google Antigravity** (Plugin + Global Rule + MCP Server)
- **Claude Code** (`~/.claude/skills`)
- **Cursor** (`~/.cursor/skills` + `.cursor/rules/mindsparq-universal-skills.mdc`)
- **OpenAI Codex CLI** (`~/.codex/skills`)
- **GitHub Copilot** (`~/.copilot/skills`)
- **Gemini CLI** (`~/.gemini/skills`)
- **OpenCode** (`~/.config/opencode/skills`)
- **Windsurf** (`~/.codeium/windsurf/skills`)
- **Universal Agent Skills** (`~/.agents/skills`)

## Key Features
1. **Zero-Bloat Progressive Routing (CLI + MCP)**
   - Installs **1 universal `SKILL.md`** per IDE (keeping context windows tiny).
   - Local BM25 router (`msq-skills route` / `msq_route` MCP tool) matches any task to the top 1–3 specialist skills in `<20ms`.
2. **Automated Skill Gatekeeper (`auto-on-pass` or `prompt`)**
   - Scans all installed IDEs or any new local skill folder.
   - Runs a **7-point Quality & Security Test Suite** (Frontmatter, Substantive Content, Zero Secret Leaks, Zero Prompt Injection/Destructive Commands, Deduplication, BM25 Routing, Size Budget).
   - **`auto-on-pass` mode (default):** Automatically absorbs any new skill that passes all 7 tests ("OK"), rebuilds the catalog, and syncs all IDEs. Failing skills are quarantined with a full report.
   - **`prompt` mode:** Displays the 7-point scorecard and asks `[y/N]` before integrating.
3. **Self-Updating & Auto-Upgrading**
   - **GitHub Actions (`.github/workflows/auto-upgrade.yml`):** Weekly scheduled upstream sync + automated `npm test` + auto-commit/version bump.
   - **Local Auto-Updater (`msq-skills update` + OS Scheduler):** Automatically pulls GitHub upgrades, scans IDEs for newly added skills, runs test-and-integrate, and re-syncs all IDEs every 12 hours on Windows (Task Scheduler) or Ubuntu/macOS (cron).

## Quick Install

### Windows (PowerShell)
```powershell
git clone https://github.com/mindsparq/mindsparq-universal-skills.git
cd mindsparq-universal-skills
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\install.ps1
```

### Ubuntu / Linux / macOS
```bash
git clone https://github.com/mindsparq/mindsparq-universal-skills.git
cd mindsparq-universal-skills
chmod +x scripts/install.sh
./scripts/install.sh
```

## CLI Reference
```bash
msq-skills route "build a secure Next.js SaaS with unslop UI"
msq-skills get msq-module-02-ui-ux-unslop
msq-skills search "design-md"
msq-skills ingest ./path/to/new-skill --mode auto-on-pass
msq-skills scan-ides --mode auto-on-pass
msq-skills mode prompt           # Switch to ask-before-integrating mode
msq-skills mode auto-on-pass     # Switch to auto-integrate-on-test-pass mode
msq-skills update                # Pull GitHub upgrades + absorb IDE skills + sync IDEs
msq-skills schedule --enable     # Enable 12-hour background auto-update
msq-skills doctor                # Verify health & IDE installation status
```
