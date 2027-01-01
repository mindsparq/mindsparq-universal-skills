#!/usr/bin/env node
/**
 * Upstream Auto-Upgrade Sync Script (runs in GitHub Actions weekly or manually).
 * Checks tracked GitHub upstream repositories for new commits/releases,
 * updates registry/upstreams-state.json, and bumps patch version if changes are found.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const HUB_ROOT = path.resolve(__dirname, '..');

async function fetchJson(url) {
  const headers = {
    'User-Agent': 'mindsparq-universal-skills-updater',
    'Accept': 'application/vnd.github+json'
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function main() {
  const upstreams = JSON.parse(fs.readFileSync(path.join(HUB_ROOT, 'sources', 'upstreams.json'), 'utf8'));
  const statePath = path.join(HUB_ROOT, 'registry', 'upstreams-state.json');
  const prevState = fs.existsSync(statePath) ? JSON.parse(fs.readFileSync(statePath, 'utf8')) : { repos: {} };
  const nextState = { checked_at: new Date().toISOString(), repos: {} };
  const upgrades = [];

  for (const item of upstreams.tracked_upstreams) {
    try {
      const repoInfo = await fetchJson(`https://api.github.com/repos/${item.repo}`);
      const defaultBranch = repoInfo.default_branch || 'main';
      const commitInfo = await fetchJson(`https://api.github.com/repos/${item.repo}/commits/${defaultBranch}`);
      const sha = commitInfo.sha?.slice(0, 12) || 'unknown';
      const pushedAt = repoInfo.pushed_at || null;
      const stars = repoInfo.stargazers_count || 0;

      nextState.repos[item.id] = {
        repo: item.repo,
        branch: defaultBranch,
        latest_sha: sha,
        pushed_at: pushedAt,
        stars
      };

      const prevSha = prevState.repos?.[item.id]?.latest_sha;
      if (prevSha && prevSha !== sha) {
        upgrades.push({ id: item.id, repo: item.repo, from: prevSha, to: sha, pushed_at: pushedAt });
      }
    } catch (err) {
      nextState.repos[item.id] = {
        ...(prevState.repos?.[item.id] || { repo: item.repo }),
        error: err.message
      };
    }
  }

  fs.mkdirSync(path.dirname(statePath), { recursive: true });
  fs.writeFileSync(statePath, JSON.stringify(nextState, null, 2));

  if (upgrades.length > 0) {
    const pkgPath = path.join(HUB_ROOT, 'package.json');
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    const parts = pkg.version.split('.').map(Number);
    parts[2] = (parts[2] || 0) + 1;
    pkg.version = parts.join('.');
    fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');

    const changelogPath = path.join(HUB_ROOT, 'CHANGELOG.md');
    const date = new Date().toISOString().slice(0, 10);
    const lines = upgrades.map(u => `- Upgraded upstream \`${u.repo}\`: \`${u.from}\` -> \`${u.to}\``).join('\n');
    const entry = `\n## v${pkg.version} (${date})\n${lines}\n`;
    const prevLog = fs.existsSync(changelogPath) ? fs.readFileSync(changelogPath, 'utf8') : '# Changelog\n';
    fs.writeFileSync(changelogPath, prevLog + entry);
  }

  console.log(JSON.stringify({ checked: upstreams.tracked_upstreams.length, upgrades }, null, 2));
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
