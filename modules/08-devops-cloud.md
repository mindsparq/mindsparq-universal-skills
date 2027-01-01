# Module 08: DevOps, Cloud & CI/CD Automation

Synthesized from: `agentic-awesome-skills` (264 DevOps skills), `agents-main`, `GitHub-Copilot-Dev-Days`.

## CI/CD & Cloud Standards
1. **Automated Pipelines:** Every repository ships with CI (lint, typecheck, unit tests, security scan) and automated scheduled maintenance/upgrade workflows.
2. **Cross-Platform Parity:** Scripts must work cleanly on **Windows 11 (PowerShell 5.1+)**, **Ubuntu Linux**, and **macOS** without fragile POSIX-only assumptions.
3. **Edge & Cloud Deployment:** Prefer Cloudflare Workers, Vercel, or containerized reproducible builds with explicit environment variable schemas (`.env.example`).
4. **Observability:** Structured JSON logs, health check endpoints, latency metrics, and automated alerts.
