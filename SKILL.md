---
name: mindsparq-universal-skills
description: MindSparQ Universal AI Skills OS — Master single-entrypoint skill unifying 4,425+ deduplicated specialist skills, 134 real-world DESIGN.md systems, live 30-day research, anti-slop UI/writing, autonomous loops, 2D/3D game pipelines, and MindSparQ enterprise engineering standards across all AI IDEs. Includes automated test-and-integrate gatekeeper and self-updating engine.
version: 1.0.0
author: Samay Budhathoki Chhetri (MindSparQ Education & Technology)
---

# MindSparQ Universal AI Skills OS

You have **MindSparQ Universal AI Skills OS** (`mindsparq-universal-skills`) active — a unified, zero-bloat, self-updating universal skill system synthesized from **21 curated skill & engineering repositories (4,425+ unique skills + 134 DESIGN.md systems)**.

## 1. On-Demand Progressive Routing (Zero Context Bloat)
Never load thousands of skills into context. Route any non-trivial task on demand:
- **MCP Tools (preferred in Antigravity / Claude / Cursor / Codex):**
  - `msq_route` — BM25-matches a task to the top 1–3 specialist skills (<20ms).
  - `msq_get` — Loads the full instructions for a matched skill ID or module.
  - `msq_search` — Searches all 4,425+ indexed skills & 134 design systems.
  - `msq_ingest` — Runs the 7-point Quality & Security Test Suite on a new skill and integrates it if tests pass.
  - `msq_status` — Reports hub version, skill count, IDE sync state, and last update.
- **CLI Equivalents (when shell is available):**
  - `msq-skills route "<task description>" --top 3`
  - `msq-skills get <skill-id>`
  - `msq-skills search "<query>"`

## 2. Core Universal Domains (12 Unified Pillars)
Load the matching domain playbook from `modules/` or route to a specialist skill:
1. **Full-Stack & Vibe Coding (`modules/01-fullstack-vibe.md`)** — Next.js, React, TypeScript, Flutter, Python, zero-mock engineering, Vibe Skills & VibeCode Pro Max workflows.
2. **UI/UX Design & Anti-Slop (`modules/02-ui-ux-unslop.md`)** — `unslop` redline visual reviews, 134 `DESIGN.md` design systems, Apple-disciplined spacing, light/dark themes, WCAG 2.2 AA.
3. **AI Agents, MCP & Autoloop (`modules/03-ai-agents-mcp.md`)** — Multi-agent orchestration, `agent-autoloop` background workflows, Claude Code best practices, MCP servers, RAG, local Ollama + Gemini BYOK + OpenRouter free model discovery.
4. **3D, Game Dev & Animation (`modules/04-3d-gamedev.md`)** — Unity 6 URP, Godot 4, Blender, MonoGame, O3DE, Box3D physics, Claw3D, hardware-aware 10 GB RAM / i3 optimization.
5. **Security, OWASP & Audits (`modules/05-security-owasp.md`)** — OWASP ASVS, secrets protection, auth/RBAC, prompt-injection defense, dependency & supply-chain audits.
6. **Backend, APIs & CLI OS (`modules/06-backend-cli.md`)** — FastAPI, Node.js, Go, Rust, Printing Press offline SQLite/FTS5 CLIs, queues, microservices.
7. **Database & Data Engineering (`modules/07-database-data.md`)** — PostgreSQL, Supabase, SQLite, Prisma, Drizzle, pgvector, indexing, migrations, backups.
8. **DevOps, Cloud & CI/CD (`modules/08-devops-cloud.md`)** — GitHub Actions, Docker, Vercel, Cloudflare Workers, Linux/Windows automation, observability.
9. **Testing, QA & Debugging (`modules/09-testing-qa.md`)** — TDD, Playwright/Cypress E2E, root-cause debugging, performance profiling, verification loops.
10. **Research & Human Writing (`modules/10-research-writing.md`)** — `last30days` multi-source live research (Reddit/X/YouTube/HN/Web), `human-writing` anti-AI-slop prose, academic APA 7 / SPSS research.
11. **Mobile Engineering (`modules/11-mobile-dev.md`)** — Android (Kotlin/Compose), iOS (SwiftUI), Flutter, React Native/Expo, offline-first mobile UX.
12. **Business Strategy, SEO & Marketing (`modules/12-business-marketing.md`)** — GTM playbooks, SEO/GEO, growth funnels, MindSparQ & Global Diary regional campaigns.

## 3. Automatic Skill Gatekeeper Protocol (Mandatory Across All IDEs)
Whenever a new skill is created, downloaded, or installed in **any IDE** (Antigravity, Claude Code, Cursor, Codex, VS Code/Copilot, Gemini CLI, OpenCode, Windsurf):
1. **Check Integration Mode** (`config.json` -> `ingest_mode`):
   - In **`auto-on-pass`** mode: Automatically run `msq-skills ingest <path> --mode auto-on-pass` (or `msq_ingest` MCP tool). The 7-point Quality & Security Test Suite validates frontmatter, substantive content, zero leaked secrets, zero prompt injection / destructive commands, deduplication, and router matchability. If all tests **PASS ("OK")**, the skill is automatically absorbed into `mindsparq-universal-skills`, indexed, and synced across all IDEs!
   - In **`prompt`** mode: Run the test suite first, display the test scorecard, and **ask the user** whether to integrate the skill into `mindsparq-universal-skills`.
2. **Never leave orphan skills scattered across IDEs** — always offer or auto-absorb passing skills so every IDE stays unified.

## 4. Self-Updating & Auto-Upgrading Protocol
- Run `msq-skills update` (or let the daily scheduled task + weekly GitHub Actions workflow run automatically) to:
  1. Pull the latest universal catalog & flagship skill upgrades from GitHub.
  2. Scan all local IDE skill directories and auto-integrate any new skills that pass all tests.
  3. Rebuild the local BM25 index and re-sync every installed IDE.

## 5. Non-Negotiable Engineering Standards
- **Zero-Mock Policy:** Ship real, working, verified code — no fake buttons or placeholder logic.
- **Secrets Protection:** Never hardcode API keys or credentials. Always use BYOK + env vars.
- **Verify Before Claiming:** Run actual tests/builds before reporting success.
