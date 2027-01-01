# Module 09: Testing, QA & Root-Cause Debugging

Synthesized from: `agentic-awesome-skills` (103 QA skills), `agents-main`, `claude-code-best-practice`.

## Verification Discipline
1. **Reproduce First:** Write a minimal failing test or deterministic reproducer before patching a bug.
2. **Layered Test Pyramid:** Fast unit tests (pure logic), integration tests (API/DB/CLI), and Playwright/E2E tests (critical user journeys).
3. **Honest Evidence:** Never claim tests or builds passed without executing them and inspecting real exit codes and output.
4. **Self-Healing Loops:** When tests fail, fix all reported errors cleanly in one pass and re-verify before finishing.
