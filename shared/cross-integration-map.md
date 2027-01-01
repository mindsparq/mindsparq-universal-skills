# Cross-Module & PC Plugin Inter-Integration Matrix (UNIVERSAL SPARQ AI)

All **16 Specialized Skill Modules**, the **SparQ Hub (`~/.sparq`)**, and **Installed PC Plugins** work together as one unified ecosystem. When executing any multi-domain task, activate the cooperating modules and native plugins below instead of working in isolation.

| Primary Module | Cooperating Modules | Integrated PC Plugins & MCP Servers |
|----------------|---------------------|--------------------------------------|
| **01 Application Engineering** | `06` (UI/UX), `13` (AI), `14` (Security), `15` (DevOps) | `vercel-plugin`, `cloudflare`, `firebase`, `supabase`, `android-cli-plugin`, `context7`, `coderabbit`, `sparq` |
| **02 Realistic 3D Worlds** | `05` (Animation/VFX), `06` (HUD), `13` (NPC AI), `14` (3D QA) | `mindsparq-unity-3d-animation` (16 Unity/Blender/PBR/QA skills), Unity MCP, Blender MCP, `sparq-3d-webgl`, `sparq-gamedev` |
| **03 2D Game Development** | `05` (Motion/VFX), `06` (UI/HUD), `14` (Game QA) | `mindsparq-unity-3d-animation`, `sparq-gamedev` |
| **04 3D Sports & AAA Games** | `02` (World), `05` (Mocap/Facial/VFX), `06` (Broadcast HUD), `14` (QA) | `mindsparq-unity-3d-animation`, Unity MCP, Blender MCP, `sparq-gamedev` |
| **05 3D Animation & VFX** | `02`, `04`, `06` (Motion), `14` (Visual QA) | `mindsparq-unity-3d-animation` (`blender-asset-pipeline`, `humanoid-animation-rigging`, `character-creature-animation`, `cinematic-camera-vfx`, `pbr-materials-shaders`, `visual-qa-and-acceptance`) |
| **06 UI/UX & Product Design** | `01` (Frontend), `07` (Brand), `14` (Accessibility QA) | `figma` (`figma-use`, `figma-code-connect`, `figma-implement-motion`), `sparq-ui-ux`, `unslop`, 134 `DESIGN.md` |
| **07 Branding & Identity** | `06` (Design System), `08` (Marketing), `11` (Strategy) | `figma`, `sparq-creative`, `image-generator` |
| **08 Marketing & Growth** | `07` (Brand), `09` (Sales), `10` (Market Research) | `last30days`, `human-writing`, `sparq-creative`, `vercel-plugin` (SEO/Web Vitals) |
| **09 Sales & Customer Success** | `08` (Growth), `11` (Business), `13` (CRM Automation) | `n8n-skills`, `gmail`, `gdrive`, `gslides`, `sparq-creative` |
| **10 Research & Intelligence** | `08` (Market), `11` (Business), `12` (Academic/EdTech) | `scientific-literature` (arXiv, PubMed, OpenAlex, EuropePMC, bioRxiv, ClinicalTrials, openFDA, dataset-curator), `last30days`, `sparq-research` |
| **11 Business Strategy** | `07`, `08`, `09`, `10`, `12` | `gslides`, `gdrive`, `sparq-architect`, `SAMAY_MASTER_SKILL_OS` |
| **12 Education & EdTech** | `01` (LMS/ERP), `06` (UX), `10` (Research), `13` (AI Tutor) | `gemini-api`, `firebase`, `supabase`, `sparq-research` |
| **13 AI, Agents & Automation** | `01`, `14` (AI Security), `15` (Deploy) | `gemini-api` (`gemini-embeddings-rag`, `gemini-api-cli`), `n8n-skills`, `vercel-plugin` (`ai-sdk`, `build-agents`), `cloudflare` (`agents-sdk`), `agy-byom`, `sparq-ai-agents`, `sparq-mcp` |
| **14 Security & QA** | All Modules (`01`–`16`) | `coderabbit` (`code-review`, `coderabbit-secure`, `autofix`), `firebase` (`firestore-rules-author`), `vercel-plugin` (`vercel-firewall`, `verification`), `sparq-security`, `sparq-testing` |
| **15 DevOps & Deployment** | `01`, `13`, `14` | `cloudflare` (`wrangler`, `cf-cli`, `workers-best-practices`), `vercel-plugin` (`deployments-cicd`, `env-vars`, `domains`), `firebase`, `railway`, `sparq-devops` |
| **16 Reverse Engineering (REA)** | `01` (Clean-Room Rebuild), `06` (Original UX), `14` (Security) | `android-cli-plugin`, `sparq-security`, `sparq-architect`, `superpowers` |

## Bidirectional Hub Synchronization
- **Primary Hub (`msq-skills` / `msq_mcp`):** Indexes all 16 Specialized Modules + 4,585+ workspace skills + all passing PC skills from `~/.sparq` and installed plugins.
- **Companion Hub (`sparq` / `sparq_mcp`):** Houses all 16 UNIVERSAL SPARQ AI Specialized Modules + Master Orchestrator inside `~/.sparq/vault/skills/` so calling either `sparq_route` or `msq_route` discovers the exact same unified intelligence!
