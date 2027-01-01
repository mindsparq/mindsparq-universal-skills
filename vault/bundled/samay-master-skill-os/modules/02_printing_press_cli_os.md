# Module 02: Printing Press CLI Generator & Offline Library

Inspired by **mvanhorn/printing-press** and **printing-press-library** — generates ship-ready CLIs for any API with a **Research -> Build -> Polish -> Publish** loop, agent-first design, **SQLite sync**, and **offline search**.

## Workflow Loop
1. **Research API:** Map endpoints, auth headers, rate limits, pagination, and JSON schemas.
2. **Build Core CLI:**
   - Language preference: **Python** (`typer` or `argparse` + `httpx` + `sqlite3`) for fast vibe coding and low RAM usage.
   - Commands: `sync`, `search <query>`, `list`, `get <id>`, `export --format json|csv`.
3. **SQLite Offline Sync:**
   - Local FTS5 (Full-Text Search) table in SQLite so MindSparQ tools and agents can search offline without hitting rate limits.
4. **Polish (Agent-First UX):**
   - Always support `--json` flag for AI agent parsing.
   - Clear exit codes, concise `--help` output, and `.env` token handling.
5. **Publish to Local Library:** Save reusable CLIs under a unified `bin/` or `scripts/` catalog with a `manifest.json`.
