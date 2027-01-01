# Changelog

## v1.0.0 (2027-01-01)
- Initial release of **MindSparQ Universal AI Skills OS**.
- Analyzed 21 repositories (13,354 raw `SKILL.md` files -> 4,425+ deduplicated skills + 134 `DESIGN.md` systems + 6 `SAMAY_MASTER_SKILL_OS` modules).
- Built zero-dependency BM25 router, CLI (`msq-skills`), and MCP server (`msq-skills-mcp`).
- Added 7-point automated Quality & Security Test Suite and Gatekeeper (`auto-on-pass` and `prompt` modes).
- Added cross-IDE installer (Antigravity, Claude Code, Cursor, Codex, GitHub Copilot, Gemini CLI, OpenCode, Windsurf, `.agents/skills`).
- Added self-updating engine (`msq-skills update`, Windows Task Scheduler / cron, and weekly GitHub Actions auto-upgrade workflow).
