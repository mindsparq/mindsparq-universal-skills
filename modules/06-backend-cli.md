# Module 06: Backend, APIs & Printing Press CLI OS

Synthesized from: `SAMAY_MASTER_SKILL_OS` (`printing-press` & `printing-press-library`), `agents-main`, `agentic-awesome-skills`.

## Backend & CLI Engineering Standards
1. **API Design:** Versioned REST/GraphQL/gRPC contracts, idempotency keys, structured JSON error envelopes, rate limiting, and OpenAPI docs.
2. **Printing Press CLI Loop (Research -> Build -> Polish -> Publish):**
   - Build ship-ready, zero-bloat CLIs in Node.js (ESM), Python, or Go with `--json` output for agent composability.
   - Pair remote APIs with **SQLite + FTS5 local offline sync** so queries work instantaneously offline.
3. **Resilience:** Timeouts, exponential backoff with jitter, circuit breakers, graceful `SIGTERM` shutdown, and structured logging (never log secrets).
