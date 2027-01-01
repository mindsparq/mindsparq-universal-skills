# UNIVERSAL SPARQ AI — MindSparQ Universal AI Skills OS (v2.0.0)

**1 Master Orchestrator · 16 Specialized Domain Modules · 4,585+ Deduplicated Skills · 134 `DESIGN.md` Systems · Ready-to-Paste Gemini Gems Pack · Auto-Test & Auto-Integrate Gatekeeper · Self-Updating Engine**

Built on a **3-Layer Architecture** (**Intelligence -> Execution -> Verification**) and **10-Stage Universal Project Lifecycle**, unifying **SAMAY AI COMMANDER**, **SAMAY DESIGN STUDIO**, **SAMAY AAA GAME STUDIO**, **SAMAY SECURITY COMMAND CENTER**, and **SAMAY REVERSE ENGINEERING & APP INTELLIGENCE STUDIO (REA)** alongside **21 curated repositories (13,357 raw `SKILL.md` files -> 4,585+ unique skills)**.

## 16 Specialized Modules (`skills/01..16`)
| # | Module | Focus |
|---|--------|-------|
| 01 | `01-application-engineering` | Web, Mobile, Desktop, SaaS, Offline-First, APIs |
| 02 | `02-3d-realistic-worlds` | GTA-style open worlds, UE5/Unity 6, terrain, NPC/traffic AI |
| 03 | `03-2d-game-development` | Godot/Unity 2D, pixel/skeletal art, platformer/RPG/arcade |
| 04 | `04-3d-sports-aaa-games` | FIFA/EA FC football, cricket, racing, locomotion, team AI |
| 05 | `05-3d-animation-vfx` | Modeling, rigging, facial/lip-sync, mocap, VFX, cinematics |
| 06 | `06-ui-ux-product-design` | **SAMAY DESIGN STUDIO** — Apple-inspired UX/UI, `unslop`, 134 `DESIGN.md` |
| 07 | `07-branding-identity` | Brand strategy, logo systems, guidelines, visual identity |
| 08 | `08-marketing-growth` | Digital, Technical/Local SEO, Paid Ads, CRO, campaigns |
| 09 | `09-sales-customer-success` | CRM, sales funnels, B2B/B2C, proposals, retention |
| 10 | `10-research-intelligence` | Academic (APA 7, SPSS/SmartPLS), market, `last30days`, tech |
| 11 | `11-business-strategy` | Startup, BMC, financial modeling, operations, franchising |
| 12 | `12-education-edtech` | Curriculum, Bloom's, LMS, AI Tutor, Abacus/STEM/Robotics, School ERP |
| 13 | `13-ai-agents-automation` | Multi-agent, RAG, MCP, BYOK Gemini/OpenRouter, n8n |
| 14 | `14-security-qa` | **SAMAY SECURITY COMMAND CENTER** — OWASP ASVS 5.0, Top 10: 2025, RLS, DevSecOps |
| 15 | `15-devops-deployment` | CI/CD, Cloudflare, Vercel, Supabase, IaC, monitoring & DR |
| 16 | `16-reverse-engineering-rea` | **SAMAY REVERSE ENGINEERING STUDIO** — Static/dynamic/behavioral REA & clean-room rebuild |

> Ready-to-paste **Google Gemini Custom Gems** are included in [`gemini-gems/GEMINI-GEMS-PACK.md`](gemini-gems/GEMINI-GEMS-PACK.md).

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
