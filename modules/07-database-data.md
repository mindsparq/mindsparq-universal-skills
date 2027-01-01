# Module 07: Database & Data Engineering

Synthesized from: `agentic-awesome-skills` (119 DB skills), `agents-main`, `Vibe-Skills`.

## Data Layer Standards
1. **Relational Integrity:** Normalize schemas first; add composite indexes for real query patterns (`EXPLAIN ANALYZE`).
2. **Supabase / PostgreSQL Security:** Enable Row-Level Security (RLS) on every public table; write explicit policies; never expose `service_role` keys to clients.
3. **Migrations & Backups:** Reversible, idempotent migrations; automated point-in-time backups and tested restore drills.
4. **Vector & Offline Search:** Use `pgvector` (HNSW/IVFFlat) for cloud semantic search and SQLite FTS5 / BM25 for zero-dependency local search.
