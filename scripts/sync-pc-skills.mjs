#!/usr/bin/env node
/**
 * Bidirectional PC Skill Absorber & Unifier:
 * Scans all installed skills across the user's PC (~/.sparq, Antigravity plugins,
 * ~/.gemini/config/skills, ~/.agents, ~/.claude, ~/.cursor, ~/.codex, ~/.copilot,
 * ~/.gemini/skills, ~/.config/opencode/skills), runs the 7-point Quality & Security
 * Test Suite on any skill missing from MindSparQ Universal Skills, and integrates
 * passing skills cleanly into registry/catalog.json + registry/pc-ecosystem-map.json.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCatalog } from '../lib/router.mjs';
import { testCandidateSkill } from '../lib/tester.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const HUB_ROOT = path.resolve(__dirname, '..');
const HOME = os.homedir();

function walkSkillFiles(dir, maxDepth = 5, depth = 0, out = []) {
  if (!fs.existsSync(dir) || depth > maxDepth) return out;
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const ent of entries) {
    if (ent.name === 'mindsparq-universal-skills' || ent.name === 'node_modules' || ent.name === '.git') continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkSkillFiles(full, maxDepth, depth + 1, out);
    else if (ent.isFile() && ent.name.toLowerCase() === 'skill.md') out.push(full);
  }
  return out;
}

const PC_SOURCES = [
  { label: 'pc:sparq-vault', dir: path.join(HOME, '.sparq', 'vault', 'skills') },
  { label: 'pc:sparq-core', dir: path.join(HOME, '.sparq', 'core-skills') },
  { label: 'pc:antigravity-plugins', dir: path.join(HOME, '.gemini', 'config', 'plugins') },
  { label: 'pc:antigravity-skills', dir: path.join(HOME, '.gemini', 'config', 'skills') },
  { label: 'pc:agents', dir: path.join(HOME, '.agents', 'skills') },
  { label: 'pc:claude', dir: path.join(HOME, '.claude', 'skills') },
  { label: 'pc:cursor', dir: path.join(HOME, '.cursor', 'skills') },
  { label: 'pc:codex', dir: path.join(HOME, '.codex', 'skills') },
  { label: 'pc:copilot', dir: path.join(HOME, '.copilot', 'skills') },
  { label: 'pc:gemini-cli', dir: path.join(HOME, '.gemini', 'skills') },
  { label: 'pc:opencode', dir: path.join(HOME, '.config', 'opencode', 'skills') }
];

const catalogPath = path.join(HUB_ROOT, 'registry', 'catalog.json');
const catalog = loadCatalog(HUB_ROOT);
const config = JSON.parse(fs.readFileSync(path.join(HUB_ROOT, 'config.json'), 'utf8'));

const existingIds = new Set(catalog.skills.map(s => s.id));
const existingHashes = new Set(catalog.skills.map(s => s.hash));

const stats = {
  scanned_at: new Date().toISOString(),
  sources_scanned: 0,
  total_pc_files_found: 0,
  already_present: 0,
  newly_integrated: 0,
  failed_security_or_quality: 0,
  by_source: {}
};

for (const src of PC_SOURCES) {
  if (!fs.existsSync(src.dir)) continue;
  stats.sources_scanned++;
  const files = walkSkillFiles(src.dir, 5);
  let srcAdded = 0;
  let srcSkipped = 0;
  let srcFailed = 0;

  for (const sf of files) {
    stats.total_pc_files_found++;
    const res = testCandidateSkill(HUB_ROOT, sf, config);
    if (!res.skill) {
      srcFailed++;
      stats.failed_security_or_quality++;
      continue;
    }
    if (existingHashes.has(res.skill.hash) || existingIds.has(res.skill.id)) {
      srcSkipped++;
      stats.already_present++;
      continue;
    }
    if (!res.ok) {
      srcFailed++;
      stats.failed_security_or_quality++;
      continue;
    }

    // Integrate cleanly into catalog
    existingHashes.add(res.skill.hash);
    existingIds.add(res.skill.id);
    catalog.skills.push({
      id: res.skill.id,
      name: res.skill.name,
      domain: res.skill.domain,
      description: res.skill.description,
      origin: 'pc-integrated',
      source_repo: src.label,
      hash: res.skill.hash,
      tags: [res.skill.domain, 'pc-integrated', src.label]
    });
    srcAdded++;
    stats.newly_integrated++;
  }

  stats.by_source[src.label] = {
    found: files.length,
    newly_integrated: srcAdded,
    already_present: srcSkipped,
    blocked_or_invalid: srcFailed
  };
}

// Recompute domain totals and save catalog
catalog.skills.sort((a, b) => a.id.localeCompare(b.id));
catalog.total_skills = catalog.skills.length;
catalog.updated_at = new Date().toISOString();
const domains = {};
for (const s of catalog.skills) domains[s.domain] = (domains[s.domain] || 0) + 1;
catalog.domains = domains;

fs.writeFileSync(catalogPath, JSON.stringify(catalog));
fs.writeFileSync(path.join(HUB_ROOT, 'registry', 'pc-sync-report.json'), JSON.stringify(stats, null, 2));

console.log(JSON.stringify({
  total_catalog_skills_now: catalog.total_skills,
  ...stats
}, null, 2));
