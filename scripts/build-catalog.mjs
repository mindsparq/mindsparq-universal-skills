#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { parseSkillFrontmatter, inferDomain } from '../lib/tester.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const HUB_ROOT = path.resolve(__dirname, '..');
const WORKSPACE_ROOT = path.resolve(HUB_ROOT, '..');

function walkFiles(dir, filenameLower, maxDepth = 7, depth = 0, out = []) {
  if (!fs.existsSync(dir) || depth > maxDepth) return out;
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const ent of entries) {
    if (ent.name === 'node_modules' || ent.name === '.git' || ent.name === 'mindsparq-universal-skills') continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkFiles(full, filenameLower, maxDepth, depth + 1, out);
    else if (ent.isFile() && ent.name.toLowerCase() === filenameLower) out.push(full);
  }
  return out;
}

const byId = new Map();
const hashSeen = new Set();

// 0. Add the 16 UNIVERSAL SPARQ AI Specialized Skill Modules (core-module)
const coreSkillsDir = path.join(HUB_ROOT, 'skills');
if (fs.existsSync(coreSkillsDir)) {
  for (const dir of fs.readdirSync(coreSkillsDir, { withFileTypes: true }).filter(d => d.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))) {
    const sf = path.join(coreSkillsDir, dir.name, 'SKILL.md');
    if (!fs.existsSync(sf)) continue;
    const content = fs.readFileSync(sf, 'utf8').replace(/\r\n/g, '\n').trim();
    const { meta, body } = parseSkillFrontmatter(content);
    const id = (meta.name || dir.name).toLowerCase();
    const desc = (meta.description || body.split('\n').find(l => l.trim() && !l.startsWith('#')) || id).slice(0, 220);
    const domain = meta.domain || inferDomain(id, desc, body);
    const hash = crypto.createHash('sha256').update(content).digest('hex').slice(0, 16);
    hashSeen.add(hash);
    byId.set(id, {
      id,
      name: meta.name || id,
      domain,
      description: desc,
      origin: 'core-module',
      source_repo: 'universal-sparq-ai',
      local_path: `skills/${dir.name}/SKILL.md`,
      hash,
      tags: [domain, 'universal-sparq-ai', 'core-module']
    });
  }
}

// 1. Add the 12 core unified domain modules as bundled skills
const modulesDir = path.join(HUB_ROOT, 'modules');
const moduleDomains = {
  '01-fullstack-vibe': 'fullstack-workflow',
  '02-ui-ux-unslop': 'frontend-ui-ux',
  '03-ai-agents-mcp': 'ai-agents-mcp',
  '04-3d-gamedev': '3d-gamedev',
  '05-security-owasp': 'security-compliance',
  '06-backend-cli': 'backend-cli',
  '07-database-data': 'database-data',
  '08-devops-cloud': 'devops-cloud',
  '09-testing-qa': 'testing-qa',
  '10-research-writing': 'research-writing',
  '11-mobile-dev': 'mobile-dev',
  '12-business-marketing': 'marketing-business'
};

for (const file of fs.readdirSync(modulesDir).filter(f => f.endsWith('.md')).sort()) {
  const full = path.join(modulesDir, file);
  const content = fs.readFileSync(full, 'utf8').replace(/\r\n/g, '\n').trim();
  const base = file.replace(/\.md$/, '');
  const id = `msq-module-${base}`;
  const firstLine = content.split('\n')[0].replace(/^#\s*/, '');
  const hash = crypto.createHash('sha256').update(content).digest('hex').slice(0, 16);
  hashSeen.add(hash);
  byId.set(id, {
    id,
    name: firstLine,
    domain: moduleDomains[base] || 'fullstack-workflow',
    description: firstLine,
    origin: 'bundled',
    source_repo: 'mindsparq-universal-skills',
    local_path: `modules/${file}`,
    hash,
    tags: [moduleDomains[base] || 'fullstack-workflow', 'universal-module', 'bundled']
  });
}

// 2. Bundle SAMAY_MASTER_SKILL_OS directly into vault/bundled/samay-master-skill-os
const samaySrc = path.join(WORKSPACE_ROOT, 'SAMAY_MASTER_SKILL_OS');
if (fs.existsSync(samaySrc)) {
  const samayDst = path.join(HUB_ROOT, 'vault', 'bundled', 'samay-master-skill-os');
  fs.mkdirSync(samayDst, { recursive: true });
  const copyRec = (s, d) => {
    fs.mkdirSync(d, { recursive: true });
    for (const e of fs.readdirSync(s, { withFileTypes: true })) {
      const sp = path.join(s, e.name);
      const dp = path.join(d, e.name);
      if (e.isDirectory()) copyRec(sp, dp);
      else fs.copyFileSync(sp, dp);
    }
  };
  copyRec(samaySrc, samayDst);
}

// 3. Index all workspace skill repositories (deduplicated)
const skipHeavyNonSkillRepos = new Set([
  'o3de-development',
  'MonoGame-develop',
  'GitHub-Copilot-Dev-Days-main',
  'happy-llm-main',
  'mindsparq-universal-skills'
]);

const repos = fs.readdirSync(WORKSPACE_ROOT, { withFileTypes: true })
  .filter(d => d.isDirectory() && !d.name.startsWith('.') && !skipHeavyNonSkillRepos.has(d.name))
  .map(d => d.name)
  .sort();

let rawScanned = 0;
let exactDupesSkipped = 0;

for (const repo of repos) {
  const repoDir = path.join(WORKSPACE_ROOT, repo);
  const skillFiles = walkFiles(repoDir, 'skill.md', 7);

  for (const sf of skillFiles) {
    rawScanned++;
    let content;
    try { content = fs.readFileSync(sf, 'utf8'); } catch { continue; }
    const norm = content.replace(/\r\n/g, '\n').trim();
    if (norm.length < 40) continue;

    const hash = crypto.createHash('sha256').update(norm).digest('hex').slice(0, 16);
    if (hashSeen.has(hash)) {
      exactDupesSkipped++;
      continue;
    }
    hashSeen.add(hash);

    const { meta, body } = parseSkillFrontmatter(norm);
    const folderName = path.basename(path.dirname(sf));
    const rawName = meta.name || folderName || repo;
    const id = rawName.toLowerCase().replace(/[^a-z0-9-_]+/g, '-').replace(/^-|-$/g, '');
    if (!id || id.length < 2) continue;

    const desc = (meta.description || body.split('\n').find(l => l.trim() && !l.startsWith('#')) || rawName)
      .replace(/\s+/g, ' ')
      .slice(0, 180);

    const domain = inferDomain(id, desc, body);
    const isSamay = repo === 'SAMAY_MASTER_SKILL_OS';

    const entry = {
      id,
      name: rawName.slice(0, 80),
      domain,
      description: desc,
      origin: isSamay ? 'bundled' : 'indexed',
      source_repo: repo,
      local_path: isSamay ? 'vault/bundled/samay-master-skill-os/SKILL.md' : undefined,
      hash,
      tags: [domain, repo.replace(/-main$/, '')]
    };

    const existing = byId.get(id);
    if (!existing || (existing.origin !== 'bundled' && norm.length > (existing._len || 0))) {
      entry._len = norm.length;
      byId.set(id, entry);
    }
  }
}

// 4. Index awesome-design-md DESIGN.md systems
const designRoot = path.join(WORKSPACE_ROOT, 'awesome-design-md-main');
let designCount = 0;
if (fs.existsSync(designRoot)) {
  const designFiles = walkFiles(designRoot, 'design.md', 4);
  for (const df of designFiles) {
    const brand = path.basename(path.dirname(df));
    const id = `design-md-${brand.toLowerCase().replace(/[^a-z0-9-_]+/g, '-')}`;
    if (byId.has(id)) continue;
    let firstDesc = `Curated DESIGN.md design system specification for ${brand}.`;
    try {
      const txt = fs.readFileSync(df, 'utf8');
      const line = txt.split('\n').find(l => l.trim().length > 25 && !l.startsWith('#'));
      if (line) firstDesc = line.trim().slice(0, 180);
    } catch {}
    byId.set(id, {
      id,
      name: `${brand} DESIGN.md`,
      domain: 'frontend-ui-ux',
      description: firstDesc,
      origin: 'indexed',
      source_repo: 'awesome-design-md-main',
      hash: crypto.createHash('sha256').update(id).digest('hex').slice(0, 16),
      tags: ['frontend-ui-ux', 'design-md', 'design-system', brand.toLowerCase()]
    });
    designCount++;
  }
}

// 5. Preserve any previously absorbed IDE skills in vault/absorbed/
const absorbedRoot = path.join(HUB_ROOT, 'vault', 'absorbed');
if (fs.existsSync(absorbedRoot)) {
  for (const sf of walkFiles(absorbedRoot, 'skill.md', 3)) {
    const norm = fs.readFileSync(sf, 'utf8').replace(/\r\n/g, '\n').trim();
    const { meta, body } = parseSkillFrontmatter(norm);
    const id = path.basename(path.dirname(sf)).toLowerCase();
    const desc = (meta.description || body.split('\n').find(l => l.trim() && !l.startsWith('#')) || id).slice(0, 180);
    const domain = inferDomain(id, desc, body);
    byId.set(id, {
      id,
      name: meta.name || id,
      domain,
      description: desc,
      origin: 'absorbed',
      source_repo: 'ide-absorbed',
      local_path: path.relative(HUB_ROOT, sf).replace(/\\/g, '/'),
      hash: crypto.createHash('sha256').update(norm).digest('hex').slice(0, 16),
      tags: [domain, 'absorbed']
    });
  }
}

const skills = Array.from(byId.values()).map(({ _len, ...clean }) => clean).sort((a, b) => a.id.localeCompare(b.id));
const domains = {};
for (const s of skills) domains[s.domain] = (domains[s.domain] || 0) + 1;

const catalog = {
  version: '2.0.0',
  generated_at: new Date().toISOString(),
  source_repos_analyzed: 21,
  raw_skill_files_scanned: rawScanned,
  exact_duplicates_removed: exactDupesSkipped,
  design_systems_indexed: designCount,
  total_skills: skills.length,
  domains,
  skills
};

const outPath = path.join(HUB_ROOT, 'registry', 'catalog.json');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(catalog));

console.log(JSON.stringify({
  outPath,
  bytes: fs.statSync(outPath).size,
  raw_skill_files_scanned: rawScanned,
  exact_duplicates_removed: exactDupesSkipped,
  design_systems_indexed: designCount,
  total_skills: skills.length,
  domains
}, null, 2));
