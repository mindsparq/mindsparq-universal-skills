import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { testCandidateSkill } from './tester.mjs';
import { loadCatalog } from './router.mjs';
import { getIdeRegistry, installAcrossIdes } from './installer.mjs';

function loadConfig(hubRoot) {
  const cfgPath = path.join(hubRoot, 'config.json');
  if (!fs.existsSync(cfgPath)) return {};
  return JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
}

function appendHistory(hubRoot, entry) {
  const logDir = path.join(hubRoot, 'logs');
  fs.mkdirSync(logDir, { recursive: true });
  const logFile = path.join(logDir, 'ingest-history.json');
  let history = [];
  if (fs.existsSync(logFile)) {
    try { history = JSON.parse(fs.readFileSync(logFile, 'utf8')); } catch { history = []; }
  }
  history.unshift({ timestamp: new Date().toISOString(), ...entry });
  fs.writeFileSync(logFile, JSON.stringify(history.slice(0, 500), null, 2));
}

function absorbSkillIntoVault(hubRoot, testResult, sourceLabel = 'local') {
  const skill = testResult.skill;
  const destDir = path.join(hubRoot, 'vault', 'absorbed', skill.id);
  fs.mkdirSync(destDir, { recursive: true });
  const destFile = path.join(destDir, 'SKILL.md');
  fs.copyFileSync(skill.source_file, destFile);

  // Update catalog.json
  const catalogPath = path.join(hubRoot, 'registry', 'catalog.json');
  const catalog = loadCatalog(hubRoot);
  const relLocal = path.relative(hubRoot, destFile).replace(/\\/g, '/');

  const record = {
    id: skill.id,
    name: skill.name,
    domain: skill.domain,
    description: skill.description,
    origin: 'absorbed',
    source_repo: sourceLabel,
    local_path: relLocal,
    hash: skill.hash,
    absorbed_at: new Date().toISOString(),
    tags: [skill.domain, 'absorbed', sourceLabel]
  };

  const idx = catalog.skills.findIndex(s => s.id === skill.id);
  if (idx >= 0) catalog.skills[idx] = { ...catalog.skills[idx], ...record };
  else catalog.skills.push(record);

  catalog.total_skills = catalog.skills.length;
  catalog.updated_at = new Date().toISOString();
  const domainCounts = {};
  for (const s of catalog.skills) domainCounts[s.domain] = (domainCounts[s.domain] || 0) + 1;
  catalog.domains = domainCounts;

  fs.mkdirSync(path.dirname(catalogPath), { recursive: true });
  fs.writeFileSync(catalogPath, JSON.stringify(catalog, null, 2));

  return record;
}

function quarantineSkill(hubRoot, testResult) {
  const qDir = path.join(hubRoot, 'quarantine', `${testResult.skill?.id || 'unknown'}-${Date.now()}`);
  fs.mkdirSync(qDir, { recursive: true });
  fs.writeFileSync(path.join(qDir, 'test-report.json'), JSON.stringify(testResult, null, 2));
  return qDir;
}

export async function ingestSkillFile(hubRoot, targetPath, options = {}) {
  const config = loadConfig(hubRoot);
  const mode = options.mode || config.ingest_mode || 'auto-on-pass';
  const sourceLabel = options.source || 'ide-import';

  let skillFile = path.resolve(targetPath);
  if (fs.existsSync(skillFile) && fs.statSync(skillFile).isDirectory()) {
    const candidate = path.join(skillFile, 'SKILL.md');
    if (fs.existsSync(candidate)) skillFile = candidate;
  }

  const testResult = testCandidateSkill(hubRoot, skillFile, config);

  if (testResult.status === 'exact-duplicate') {
    return { action: 'skipped-duplicate', testResult };
  }

  if (!testResult.ok) {
    const qPath = quarantineSkill(hubRoot, testResult);
    appendHistory(hubRoot, {
      action: 'quarantined',
      skill_id: testResult.skill?.id,
      source: sourceLabel,
      failed_checks: testResult.checks.filter(c => !c.passed)
    });
    return { action: 'quarantined', quarantinePath: qPath, testResult };
  }

  let shouldIntegrate = false;
  if (mode === 'auto-on-pass' || options.yes) {
    shouldIntegrate = true;
  } else if (mode === 'prompt') {
    if (process.stdin.isTTY) {
      console.log(`\n[MindSparQ Gatekeeper] Candidate skill PASSED all 7 tests: ${testResult.skill.id} (${testResult.skill.domain})`);
      console.log(`  Description: ${testResult.skill.description}`);
      const rl = readline.createInterface({ input, output });
      const ans = await rl.question('  Integrate into MindSparQ Universal Skills & sync all IDEs? [y/N]: ');
      rl.close();
      shouldIntegrate = /^y(es)?$/i.test(ans.trim());
    } else {
      return { action: 'awaiting-confirmation', testResult };
    }
  }

  if (!shouldIntegrate) {
    appendHistory(hubRoot, { action: 'declined-by-user', skill_id: testResult.skill.id, source: sourceLabel });
    return { action: 'declined', testResult };
  }

  const record = absorbSkillIntoVault(hubRoot, testResult, sourceLabel);
  appendHistory(hubRoot, {
    action: 'integrated',
    mode,
    skill_id: record.id,
    domain: record.domain,
    source: sourceLabel,
    hash: record.hash
  });

  if (config.auto_sync_ides_on_ingest && !options.noSync) {
    installAcrossIdes(hubRoot, { ide: 'auto' });
  }

  return { action: 'integrated', record, testResult };
}

function findSkillFilesInDir(dir, maxDepth = 3, depth = 0, out = []) {
  if (!fs.existsSync(dir) || depth > maxDepth) return out;
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const ent of entries) {
    if (ent.name === 'mindsparq-universal-skills' || ent.name === 'node_modules' || ent.name === '.git') continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) findSkillFilesInDir(full, maxDepth, depth + 1, out);
    else if (ent.isFile() && ent.name.toLowerCase() === 'skill.md') out.push(full);
  }
  return out;
}

export async function scanAllIdesForNewSkills(hubRoot, options = {}) {
  const ides = getIdeRegistry();
  const seenDirs = new Set();
  const summary = {
    scanned_ides: [],
    discovered: 0,
    integrated: [],
    skipped_duplicate: 0,
    quarantined: [],
    awaiting_confirmation: [],
    declined: []
  };

  for (const ide of ides) {
    if (!ide.skillsScanDir || !fs.existsSync(ide.skillsScanDir)) continue;
    const normDir = path.resolve(ide.skillsScanDir).toLowerCase();
    if (seenDirs.has(normDir)) continue;
    seenDirs.add(normDir);
    summary.scanned_ides.push({ id: ide.id, dir: ide.skillsScanDir });

    const files = findSkillFilesInDir(ide.skillsScanDir, 3);
    for (const sf of files) {
      summary.discovered++;
      const res = await ingestSkillFile(hubRoot, sf, {
        ...options,
        source: `ide:${ide.id}`,
        noSync: true
      });
      if (res.action === 'integrated') summary.integrated.push(res.record.id);
      else if (res.action === 'skipped-duplicate') summary.skipped_duplicate++;
      else if (res.action === 'quarantined') summary.quarantined.push({ file: sf, id: res.testResult.skill?.id });
      else if (res.action === 'awaiting-confirmation') summary.awaiting_confirmation.push({ file: sf, id: res.testResult.skill?.id });
      else if (res.action === 'declined') summary.declined.push(res.testResult.skill?.id);
    }
  }

  if (summary.integrated.length > 0 && !options.noSync) {
    installAcrossIdes(hubRoot, { ide: 'auto' });
  }

  return summary;
}
