#!/usr/bin/env node
/**
 * Integrates UNIVERSAL SPARQ AI v2.0.0 (1 Master Orchestrator + 16 Specialized Modules)
 * directly into the user's local ~/.sparq Universal Hub, rebuilds ~/.sparq's registry,
 * and re-syncs ~/.sparq across all IDEs so `sparq` and `msq-skills` work as one unified system.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const HUB_ROOT = path.resolve(__dirname, '..');
const SPARQ_ROOT = path.join(os.homedir(), '.sparq');

if (!fs.existsSync(SPARQ_ROOT)) {
  console.log(JSON.stringify({ sparq_found: false, message: '~/.sparq not installed on this machine; skipped.' }));
  process.exit(0);
}

const DOMAIN_MAP = {
  '01-application-engineering': 'fullstack',
  '02-3d-realistic-worlds': 'gamedev',
  '03-2d-game-development': 'gamedev',
  '04-3d-sports-aaa-games': 'gamedev',
  '05-3d-animation-vfx': '3d-webgl',
  '06-ui-ux-product-design': 'ui-ux',
  '07-branding-identity': 'creative',
  '08-marketing-growth': 'creative',
  '09-sales-customer-success': 'creative',
  '10-research-intelligence': 'research',
  '11-business-strategy': 'architect',
  '12-education-edtech': 'research',
  '13-ai-agents-automation': 'ai-agents',
  '14-security-qa': 'security',
  '15-devops-deployment': 'devops',
  '16-reverse-engineering-rea': 'security'
};

const integrated = [];

// 1. Copy all 16 Specialized Modules into ~/.sparq/vault/skills/<domain>/<id>/SKILL.md
for (const [modId, sparqDomain] of Object.entries(DOMAIN_MAP)) {
  const src = path.join(HUB_ROOT, 'skills', modId, 'SKILL.md');
  if (!fs.existsSync(src)) continue;
  const dstDir = path.join(SPARQ_ROOT, 'vault', 'skills', sparqDomain, modId);
  fs.mkdirSync(dstDir, { recursive: true });
  fs.copyFileSync(src, path.join(dstDir, 'SKILL.md'));
  integrated.push({ id: modId, sparq_domain: sparqDomain });
}

// 2. Also add the Master Orchestrator into ~/.sparq/vault/skills/architect/universal-sparq-orchestrator/SKILL.md
const orchSrc = path.join(HUB_ROOT, 'SKILL.md');
const orchDstDir = path.join(SPARQ_ROOT, 'vault', 'skills', 'architect', 'universal-sparq-orchestrator');
fs.mkdirSync(orchDstDir, { recursive: true });
fs.copyFileSync(orchSrc, path.join(orchDstDir, 'SKILL.md'));
integrated.push({ id: 'universal-sparq-orchestrator', sparq_domain: 'architect' });

// 3. Upgrade ~/.sparq/core-skills/sparq/SKILL.md to cross-integrate UNIVERSAL SPARQ AI v2.0.0
const sparqCoreSkill = path.join(SPARQ_ROOT, 'core-skills', 'sparq', 'SKILL.md');
if (fs.existsSync(sparqCoreSkill)) {
  let content = fs.readFileSync(sparqCoreSkill, 'utf8');
  const marker = '## UNIVERSAL SPARQ AI v2.0.0 Cross-Integration';
  if (!content.includes(marker)) {
    const addition = `\n\n${marker}

SparQ is bidirectionally unified with **UNIVERSAL SPARQ AI v2.0.0** (\`mindsparq-universal-skills\`):
- **3-Layer Execution:** **Layer 1 (Intelligence)** -> **Layer 2 (Execution)** -> **Layer 3 (Verification)** across the **10-Stage Universal Project Lifecycle**.
- **16 Specialized Core Modules Installed in Vault:** \`01-application-engineering\`, \`02-3d-realistic-worlds\`, \`03-2d-game-development\`, \`04-3d-sports-aaa-games\`, \`05-3d-animation-vfx\`, \`06-ui-ux-product-design\` (SAMAY DESIGN STUDIO), \`07-branding-identity\`, \`08-marketing-growth\`, \`09-sales-customer-success\`, \`10-research-intelligence\`, \`11-business-strategy\`, \`12-education-edtech\`, \`13-ai-agents-automation\`, \`14-security-qa\` (SAMAY SECURITY COMMAND CENTER), \`15-devops-deployment\`, and \`16-reverse-engineering-rea\` (SAMAY REVERSE ENGINEERING STUDIO), plus \`universal-sparq-orchestrator\`.
- **Unified Routing & Auto-Ingest:** Use \`sparq_route\` / \`sparq_get\` alongside \`msq_route\` / \`msq_get\` / \`msq_ingest\` so every new skill added in any IDE is automatically tested (7-point security & quality gate) and synced across all IDEs.
`;
    fs.writeFileSync(sparqCoreSkill, content.trimEnd() + addition, 'utf8');
  }
}

// 4. Rebuild ~/.sparq registry
const rebuildOut = execFileSync(process.execPath, [path.join(SPARQ_ROOT, 'scripts', 'rebuild-registry.mjs')], {
  cwd: SPARQ_ROOT,
  encoding: 'utf8'
}).trim();

// 5. Re-sync ~/.sparq core skills to IDEs (auto-detected)
let sparqInstallOut = '';
try {
  sparqInstallOut = execFileSync(process.execPath, [path.join(SPARQ_ROOT, 'bin', 'sparq.mjs'), 'install', '--ide', 'auto'], {
    cwd: SPARQ_ROOT,
    encoding: 'utf8'
  }).trim();
} catch (err) {
  sparqInstallOut = `warning: ${err.message.split('\n')[0]}`;
}

console.log(JSON.stringify({
  sparq_found: true,
  integrated_count: integrated.length,
  rebuild_output: rebuildOut,
  sparq_sync_status: sparqInstallOut.slice(0, 400)
}, null, 2));
