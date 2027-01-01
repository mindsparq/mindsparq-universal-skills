import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { scanAllIdesForNewSkills } from './ingestor.mjs';
import { installAcrossIdes } from './installer.mjs';

function runGit(hubRoot, args) {
  return execFileSync('git', args, {
    cwd: hubRoot,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe']
  }).trim();
}

export async function runAutoUpdate(hubRoot, options = {}) {
  const report = {
    started_at: new Date().toISOString(),
    git_pull: 'skipped',
    upstream_check: [],
    ide_ingest: null,
    ide_sync: null,
    finished_at: null
  };

  // 1. Pull latest from GitHub remote if this is a git repo with origin
  if (fs.existsSync(path.join(hubRoot, '.git')) && !options.offline) {
    try {
      const remote = runGit(hubRoot, ['remote']);
      if (remote.includes('origin')) {
        report.git_pull = runGit(hubRoot, ['pull', '--rebase', '--autostash', 'origin', 'main']) || 'up-to-date';
      }
    } catch (err) {
      report.git_pull = `warning: ${err.message.split('\n')[0]}`;
    }
  }

  // 2. Scan all local IDEs for newly added skills and auto-integrate passing ones
  report.ide_ingest = await scanAllIdesForNewSkills(hubRoot, {
    mode: options.mode || 'auto-on-pass',
    noSync: true
  });

  // 3. Re-sync across all detected IDEs
  report.ide_sync = installAcrossIdes(hubRoot, { ide: options.ide || 'auto' });

  report.finished_at = new Date().toISOString();
  const statePath = path.join(hubRoot, 'registry', 'last-update.json');
  fs.mkdirSync(path.dirname(statePath), { recursive: true });
  fs.writeFileSync(statePath, JSON.stringify(report, null, 2));

  return report;
}

export function configureAutoUpdateSchedule(hubRoot, enable = true) {
  const taskName = 'MindSparQ-Universal-Skills-AutoUpdate';
  const scriptPath = path.join(hubRoot, 'bin', 'msq-skills.mjs');

  if (process.platform === 'win32') {
    if (!enable) {
      try {
        execFileSync('schtasks', ['/Delete', '/TN', taskName, '/F'], { stdio: 'pipe' });
        return { platform: 'win32', enabled: false, taskName };
      } catch (err) {
        return { platform: 'win32', enabled: false, note: err.message.split('\n')[0] };
      }
    }
    const cmd = `node "${scriptPath}" update --mode auto-on-pass`;
    try {
      execFileSync('schtasks', [
        '/Create',
        '/TN', taskName,
        '/TR', cmd,
        '/SC', 'HOURLY',
        '/MO', '12',
        '/F'
      ], { stdio: 'pipe' });
      return { platform: 'win32', enabled: true, taskName, schedule: 'Every 12 hours', command: cmd };
    } catch (err) {
      return { platform: 'win32', enabled: false, error: err.message.split('\n')[0] };
    }
  }

  // Linux / macOS instructions (for Ubuntu 26.10 dual-boot)
  const cronLine = `0 */12 * * * node "${scriptPath}" update --mode auto-on-pass >> "$HOME/.mindsparq-skills-update.log" 2>&1`;
  return {
    platform: process.platform,
    enabled: false,
    manual_cron_entry: cronLine,
    note: 'Add the cron line above via `crontab -e` on Ubuntu/macOS.'
  };
}
