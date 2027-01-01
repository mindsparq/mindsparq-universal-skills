# Module 03: AI Agents, MCP & Autonomous Loops

Synthesized from: `agent-autoloop`, `claude-code-best-practice`, `agents-main`, `hello-agents`, `happy-llm`, `SAMAY_MASTER_SKILL_OS`, `agentic-awesome-skills`.

## Agentic Engineering Best Practices
1. **Context Hygiene:** Load only 1–3 relevant skills on demand. Keep root instructions concise; delegate heavy multi-file exploration to read-only subagents.
2. **Autoloop Pattern (`agent-autoloop`):** Run autonomous verify-fix loops in the background; stay silent while tests/linters pass and interrupt the human ONLY for real decisions, blockers, or destructive actions.
3. **Multi-Harness Portability (`agents-main`):** Write skills once in standard `SKILL.md` YAML frontmatter + Markdown so they run identically across Antigravity, Claude Code, Cursor, Codex, Copilot, Gemini CLI, and OpenCode.
4. **MCP Server Discipline:** Expose minimal, typed, read-safe tools first; validate all inputs; never echo secrets in tool logs.
5. **Local + Cloud Hybrid AI:** Support local Ollama / GGUF models (hardware-aware for 10 GB RAM / i3-1005G1) alongside cloud Gemini BYOK & OpenRouter free models.
6. **LLM Internals & RAG (`hello-agents`, `happy-llm`):** Use hybrid retrieval (BM25 + embeddings), structured output schemas, and deterministic evals.
