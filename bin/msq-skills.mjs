#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { routeQuery, getSkillContent, loadCatalog } from '../lib/router.mjs';
import { installAcrossIdes, runDoctor } from '../lib/installer.mjs';
import { ingestSkillFile, scanAllIdesForNewSkills } from '../lib/ingestor.mjs';
import { runAutoUpdate, configureAutoUpdateSchedule } from '../lib/updater.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const HUB_ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      if (eq !== -1) {
        flags[a.slice(2, eq)] = a.slice(eq + 1);
      } else {
        const key = a.slice(2);
        const next = argv[i + 1];
        if (next && !next.startsWith('--')) {
          flags[key] = next;
          i++;
        } else {
          flags[key] = true;
        }
      }
    } else if (a === '-h') flags.help = true;
    else if (a === '-v') flags.version = true;
    else positional.push(a);
  }
  return { positional, flags };
}

function getVersion() {
  try {
    return JSON.parse(fs.readFileSync(path.join(HUB_ROOT, 'package.json'), 'utf8')).version || '1.0.0';
  } catch {
    return '1.0.0';
  }
}

function printHelp() {
  console.log(`
  MindSparQ Universal AI Skills OS (v${getVersion()})
  One Universal Skill · 4,425+ Indexed Skills · Auto-Ingest Gatekeeper · Self-Updating

  COMMANDS
    msq-skills route "<task>" [--top 3] [--domain <d>] [--json]
    msq-skills get <skill-id> [--json]
    msq-skills search "<query>" [--top 10] [--json]
    msq-skills domains [--json]
    msq-skills ingest <path-to-skill> [--mode auto-on-pass|prompt] [--yes] [--json]
    msq-skills scan-ides [--mode auto-on-pass|prompt] [--json]
    msq-skills mode [auto-on-pass|prompt]
    msq-skills install [--ide auto|all|antigravity,claude,cursor,codex,copilot,gemini,opencode,windsurf,universal] [--json]
    msq-skills update [--mode auto-on-pass|prompt] [--offline] [--json]
    msq-skills schedule --enable | --disable [--json]
    msq-skills doctor [--json]
`);
}

async function main() {
  const { positional, flags } = parseArgs(process.argv.slice(2));
  const cmd = (positional[0] || '').toLowerCase();

  if (flags.version || cmd === 'version') {
    console.log(`mindsparq-universal-skills ${getVersion()}`);
    return;
  }
  if (!cmd || cmd === 'help' || flags.help) {
    printHelp();
    return;
  }

  switch (cmd) {
    case 'route': {
      const q = positional.slice(1).join(' ').trim();
      if (!q) {
        console.error('Usage: msq-skills route "<task>" [--top 3] [--domain <domain>]');
        process.exit(1);
      }
      const res = routeQuery(HUB_ROOT, q, { top: flags.top || 3, domain: flags.domain });
      if (flags.json) return console.log(JSON.stringify(res, null, 2));
      console.log(`Matched ${res.matches.length} / ${res.total_indexed} indexed skills for: "${q}"\n`);
      for (const m of res.matches) {
        console.log(`  - ${m.id} [${m.domain}] (score ${m.score}, origin: ${m.origin})`);
        console.log(`    ${m.description}`);
      }
      break;
    }

    case 'search': {
      const q = positional.slice(1).join(' ').trim();
      const res = routeQuery(HUB_ROOT, q, { top: flags.top || 10, domain: flags.domain });
      if (flags.json) return console.log(JSON.stringify(res, null, 2));
      for (const m of res.matches) {
        console.log(`${m.id} [${m.domain}] — ${m.description}`);
      }
      break;
    }

    case 'get': {
      const id = positional[1];
      if (!id) {
        console.error('Usage: msq-skills get <skill-id>');
        process.exit(1);
      }
      const res = getSkillContent(HUB_ROOT, id);
      if (flags.json) return console.log(JSON.stringify(res, null, 2));
      if (!res.found) {
        console.error(res.error);
        process.exit(1);
      }
      console.log(res.content);
      break;
    }

    case 'domains': {
      const catalog = loadCatalog(HUB_ROOT);
      if (flags.json) return console.log(JSON.stringify(catalog.domains || {}, null, 2));
      console.log(`Total indexed skills: ${catalog.total_skills}\n`);
      for (const [d, count] of Object.entries(catalog.domains || {}).sort((a, b) => b[1] - a[1])) {
        console.log(`  ${d.padEnd(24)} ${count}`);
      }
      break;
    }

    case 'ingest': {
      const target = positional[1];
      if (!target) {
        console.error('Usage: msq-skills ingest <path-to-skill-dir-or-SKILL.md> [--mode auto-on-pass|prompt]');
        process.exit(1);
      }
      const res = await ingestSkillFile(HUB_ROOT, target, {
        mode: flags.mode,
        yes: Boolean(flags.yes),
        source: flags.source || 'manual-ingest'
      });
      if (flags.json) return console.log(JSON.stringify(res, null, 2));
      console.log(`Gatekeeper result: ${res.action.toUpperCase()} (${res.testResult?.skill?.id || 'unknown'})`);
      for (const c of res.testResult?.checks || []) {
        console.log(`  [${c.passed ? 'OK' : 'FAIL'}] ${c.id} ${c.label}: ${c.detail}`);
      }
      break;
    }

    case 'scan-ides': {
      const res = await scanAllIdesForNewSkills(HUB_ROOT, {
        mode: flags.mode,
        yes: Boolean(flags.yes)
      });
      if (flags.json) return console.log(JSON.stringify(res, null, 2));
      console.log(`Scanned ${res.scanned_ides.length} IDE directories, discovered ${res.discovered} skills:`);
      console.log(`  Integrated: ${res.integrated.length}`);
      console.log(`  Skipped duplicates: ${res.skipped_duplicate}`);
      console.log(`  Quarantined (failed tests): ${res.quarantined.length}`);
      if (res.awaiting_confirmation.length) {
        console.log(`  Awaiting confirmation: ${res.awaiting_confirmation.length}`);
      }
      break;
    }

    case 'mode': {
      const cfgPath = path.join(HUB_ROOT, 'config.json');
      const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
      const newMode = positional[1];
      if (!newMode) {
        console.log(`Current ingest_mode: ${cfg.ingest_mode}`);
        return;
      }
      if (!['auto-on-pass', 'prompt'].includes(newMode)) {
        console.error('Valid modes: auto-on-pass | prompt');
        process.exit(1);
      }
      cfg.ingest_mode = newMode;
      fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2));
      console.log(`Updated ingest_mode to: ${newMode}`);
      break;
    }

    case 'install': {
      const res = installAcrossIdes(HUB_ROOT, { ide: flags.ide || 'auto' });
      if (flags.json) return console.log(JSON.stringify(res, null, 2));
      for (const r of res) {
        console.log(`  [${r.status.toUpperCase()}] ${r.name} -> ${r.path || r.error}`);
      }
      break;
    }

    case 'update': {
      const res = await runAutoUpdate(HUB_ROOT, {
        mode: flags.mode || 'auto-on-pass',
        offline: Boolean(flags.offline),
        ide: flags.ide || 'auto'
      });
      if (flags.json) return console.log(JSON.stringify(res, null, 2));
      console.log(`Auto-Update Complete:`);
      console.log(`  Git pull: ${res.git_pull}`);
      console.log(`  IDE scan integrated: ${res.ide_ingest?.integrated?.length || 0} new skill(s)`);
      console.log(`  IDEs synced: ${res.ide_sync?.filter(x => x.status === 'installed').length || 0}`);
      break;
    }

    case 'schedule': {
      const enable = flags.disable ? false : true;
      const res = configureAutoUpdateSchedule(HUB_ROOT, enable);
      if (flags.json) return console.log(JSON.stringify(res, null, 2));
      console.log(JSON.stringify(res, null, 2));
      break;
    }

    case 'doctor': {
      const res = runDoctor(HUB_ROOT);
      if (flags.json) return console.log(JSON.stringify(res, null, 2));
      console.log(`MindSparQ Universal Skills Doctor`);
      console.log(`  Hub Root: ${res.hub_root}`);
      console.log(`  Indexed Skills: ${res.total_indexed_skills} (Absorbed from IDEs: ${res.absorbed_ide_skills})`);
      console.log(`  IDEs:`);
      for (const i of res.ides) {
        console.log(`    - ${i.name.padEnd(34)} detected=${String(i.detected).padEnd(5)} installed=${i.installed}`);
      }
      break;
    }

    default:
      console.error(`Unknown command: ${cmd}`);
      printHelp();
      process.exit(1);
  }
}

main().catch(err => {
  console.error(err.message || err);
  process.exit(1);
});
