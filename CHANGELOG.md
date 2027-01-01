# Changelog

## v2.0.0 (2027-01-01) — UNIVERSAL SPARQ AI
- Upgraded to **UNIVERSAL SPARQ AI** 3-Layer Architecture (Intelligence, Execution, Verification) + 10-Stage Universal Project Lifecycle + 15 Mandatory Quality Rules.
- Added **16 Specialized Skill Modules** (`skills/01..16`) integrating **SAMAY AI COMMANDER**, **SAMAY DESIGN STUDIO**, **SAMAY AAA GAME STUDIO**, **SAMAY SECURITY COMMAND CENTER**, and **SAMAY REVERSE ENGINEERING & APP INTELLIGENCE STUDIO (REA)**.
- Added Shared Knowledge & Tool Intelligence Layer (`shared/software-tool-registry.json`, `shared/mcp-registry.json` with 20 MCP categories, execution lifecycle, QA/security checklists, reusable templates, and multi-domain examples).
- Added Ready-to-Paste **Google Gemini Custom Gems Pack** (`gemini-gems/GEMINI-GEMS-PACK.md`) with 60-Skill Ecosystem Mapping.
- Expanded automated test suite to validate all 16 specialized modules, shared registries, security gatekeeper, and MCP server.

## v1.0.0 (2027-01-01)
- Initial release of **MindSparQ Universal AI Skills OS**.
- Analyzed 21 repositories (13,354 raw `SKILL.md` files -> 4,425+ deduplicated skills + 134 `DESIGN.md` systems + 6 `SAMAY_MASTER_SKILL_OS` modules).
- Built zero-dependency BM25 router, CLI (`msq-skills`), and MCP server (`msq-skills-mcp`).
- Added 7-point automated Quality & Security Test Suite and Gatekeeper (`auto-on-pass` and `prompt` modes).
- Added cross-IDE installer (Antigravity, Claude Code, Cursor, Codex, GitHub Copilot, Gemini CLI, OpenCode, Windsurf, `.agents/skills`).
- Added self-updating engine (`msq-skills update`, Windows Task Scheduler / cron, and weekly GitHub Actions auto-upgrade workflow).
