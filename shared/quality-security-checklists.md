# Quality Assurance & Security Master Checklists

## A. 15 Mandatory Quality Rules (UNIVERSAL SPARQ AI)
1. **Audit First** — Inspect existing codebase, configs, and assets before modifying.
2. **Research First** — Verify official docs and current stable versions.
3. **No Fake Implementation** — Every UI control, endpoint, and workflow must be real.
4. **No Fake Testing** — Execute tests and inspect real exit codes before reporting pass.
5. **Production Quality** — Modular, typed, maintainable, error-handled architecture.
6. **Security First** — Zero hardcoded secrets; OWASP controls, RBAC, input validation, encryption.
7. **Responsive First** — Phone, tablet, desktop (and TV/foldable when required).
8. **Visual Quality** — Consistent typography, spacing, contrast, PBR lighting, and smooth motion.
9. **Performance First** — Profile CPU/GPU/RAM/bundle size; support budget/low-end hardware.
10. **Documentation** — Maintain README, ADRs, API docs, and known limitations.
11. **Cost Awareness** — Prefer open-source/free tiers unless paid services provide clear ROI.
12. **Approval Gates** — Confirm before destructive DB ops, prod deploys, force pushes, or spend.
13. **Version Control** — Clean, atomic, reversible Git commits and branches.
14. **Real Assets** — Original or properly licensed assets with tracked license metadata.
15. **Continuous Validation** — Verify each milestone before starting the next.

## B. Pre-Release Security & QA Gate
- [ ] Zero secrets/API keys in code, git history, or client bundles.
- [ ] Input validation & output sanitization at every trust boundary.
- [ ] AuthN/AuthZ (RLS/RBAC) tested for unauthorized access rejection.
- [ ] Unit, integration, and critical-path E2E tests executed and passing.
- [ ] WCAG 2.2 AA contrast, keyboard navigation, and screen-reader labels checked.
- [ ] Core Web Vitals / target FPS (Low 30 / Med 45-60 / High 60) profiled.
- [ ] Rollback procedure and backup verification documented.
