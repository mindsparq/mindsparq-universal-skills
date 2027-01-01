import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export function getIdeRegistry() {
  const home = os.homedir();
  return [
    {
      id: 'antigravity',
      name: 'Google Antigravity',
      detectDir: path.join(home, '.gemini', 'antigravity'),
      pluginDir: path.join(home, '.gemini', 'config', 'plugins', 'mindsparq-universal-skills'),
      skillsScanDir: path.join(home, '.gemini', 'config', 'skills'),
      mode: 'antigravity-plugin'
    },
    {
      id: 'universal',
      name: 'Universal Agent Skills (.agents)',
      detectDir: path.join(home, '.agents'),
      skillsDir: path.join(home, '.agents', 'skills'),
      skillsScanDir: path.join(home, '.agents', 'skills'),
      mode: 'skill-folder'
    },
    {
      id: 'claude',
      name: 'Claude Code',
      detectDir: path.join(home, '.claude'),
      skillsDir: path.join(home, '.claude', 'skills'),
      skillsScanDir: path.join(home, '.claude', 'skills'),
      mode: 'skill-folder'
    },
    {
      id: 'cursor',
      name: 'Cursor',
      detectDir: path.join(home, '.cursor'),
      skillsDir: path.join(home, '.cursor', 'skills'),
      skillsScanDir: path.join(home, '.cursor', 'skills'),
      rulesDir: path.join(home, '.cursor', 'rules'),
      mode: 'cursor'
    },
    {
      id: 'codex',
      name: 'OpenAI Codex CLI',
      detectDir: path.join(home, '.codex'),
      skillsDir: path.join(home, '.codex', 'skills'),
      skillsScanDir: path.join(home, '.codex', 'skills'),
      mode: 'skill-folder'
    },
    {
      id: 'copilot',
      name: 'GitHub Copilot',
      detectDir: path.join(home, '.copilot'),
      skillsDir: path.join(home, '.copilot', 'skills'),
      skillsScanDir: path.join(home, '.copilot', 'skills'),
      mode: 'skill-folder'
    },
    {
      id: 'gemini',
      name: 'Gemini CLI',
      detectDir: path.join(home, '.gemini'),
      skillsDir: path.join(home, '.gemini', 'skills'),
      skillsScanDir: path.join(home, '.gemini', 'skills'),
      mode: 'skill-folder'
    },
    {
      id: 'opencode',
      name: 'OpenCode',
      detectDir: path.join(home, '.config', 'opencode'),
      skillsDir: path.join(home, '.config', 'opencode', 'skills'),
      skillsScanDir: path.join(home, '.config', 'opencode', 'skills'),
      mode: 'skill-folder'
    },
    {
      id: 'windsurf',
      name: 'Windsurf',
      detectDir: path.join(home, '.codeium', 'windsurf'),
      skillsDir: path.join(home, '.codeium', 'windsurf', 'skills'),
      skillsScanDir: path.join(home, '.codeium', 'windsurf', 'skills'),
      mode: 'skill-folder'
    }
  ];
}

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const ent of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, ent.name);
    const d = path.join(dst, ent.name);
    if (ent.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

export function installAcrossIdes(hubRoot, options = {}) {
  const ideArg = String(options.ide || 'auto').toLowerCase();
  const registry = getIdeRegistry();
  const targets = ideArg === 'all'
    ? registry
    : ideArg === 'auto'
      ? registry.filter(ide => fs.existsSync(ide.detectDir) || ide.id === 'universal')
      : registry.filter(ide => ideArg.split(',').map(s => s.trim()).includes(ide.id));

  const results = [];
  const skillSrc = path.join(hubRoot, 'SKILL.md');
  const ruleSrc = path.join(hubRoot, 'rules', 'AGENTS.md');
  const modulesSrc = path.join(hubRoot, 'modules');
  const specializedSkillsSrc = path.join(hubRoot, 'skills');
  const sharedSrc = path.join(hubRoot, 'shared');
  const mcpBin = path.join(hubRoot, 'bin', 'msq-mcp.mjs');

  for (const ide of targets) {
    try {
      if (ide.mode === 'antigravity-plugin') {
        const pluginSkillDir = path.join(ide.pluginDir, 'skills', 'mindsparq-universal-skills');
        const pluginRulesDir = path.join(ide.pluginDir, 'rules');
        fs.mkdirSync(pluginSkillDir, { recursive: true });
        fs.mkdirSync(pluginRulesDir, { recursive: true });
        fs.copyFileSync(skillSrc, path.join(pluginSkillDir, 'SKILL.md'));
        copyDir(modulesSrc, path.join(pluginSkillDir, 'modules'));
        if (fs.existsSync(specializedSkillsSrc)) copyDir(specializedSkillsSrc, path.join(pluginSkillDir, 'skills'));
        if (fs.existsSync(sharedSrc)) copyDir(sharedSrc, path.join(pluginSkillDir, 'shared'));
        fs.copyFileSync(ruleSrc, path.join(pluginRulesDir, 'AGENTS.md'));

        const mcpConfig = {
          mcpServers: {
            'mindsparq-universal-skills': {
              command: 'node',
              args: [mcpBin],
              env: {
                MSQ_SKILLS_HOME: hubRoot
              }
            }
          }
        };
        fs.writeFileSync(path.join(ide.pluginDir, 'mcp_config.json'), JSON.stringify(mcpConfig, null, 2));
        fs.writeFileSync(path.join(ide.pluginDir, 'plugin.json'), JSON.stringify({
          name: 'mindsparq-universal-skills',
          version: '2.0.0',
          description: 'UNIVERSAL SPARQ AI v2.0.0 — Master Orchestrator + 16 Specialized Modules + 4,580+ indexed skills, auto-ingest gatekeeper, self-updating hub',
          author: 'MindSparQ Education & Technology'
        }, null, 2));

        results.push({ id: ide.id, name: ide.name, status: 'installed', path: ide.pluginDir });
      } else {
        const destSkillDir = path.join(ide.skillsDir, 'mindsparq-universal-skills');
        fs.mkdirSync(destSkillDir, { recursive: true });
        fs.copyFileSync(skillSrc, path.join(destSkillDir, 'SKILL.md'));
        copyDir(modulesSrc, path.join(destSkillDir, 'modules'));
        if (fs.existsSync(specializedSkillsSrc)) copyDir(specializedSkillsSrc, path.join(destSkillDir, 'skills'));
        if (fs.existsSync(sharedSrc)) copyDir(sharedSrc, path.join(destSkillDir, 'shared'));

        if (ide.mode === 'cursor' && ide.rulesDir) {
          fs.mkdirSync(ide.rulesDir, { recursive: true });
          const ruleText = fs.readFileSync(ruleSrc, 'utf8');
          const mdc = `---\ndescription: MindSparQ Universal Skills OS & Auto-Ingest Gatekeeper\nalwaysApply: true\n---\n\n${ruleText}`;
          fs.writeFileSync(path.join(ide.rulesDir, 'mindsparq-universal-skills.mdc'), mdc);
        }

        results.push({ id: ide.id, name: ide.name, status: 'installed', path: destSkillDir });
      }
    } catch (err) {
      results.push({ id: ide.id, name: ide.name, status: 'error', error: err.message });
    }
  }

  // Write install manifest
  const manifestPath = path.join(hubRoot, 'registry', 'install-state.json');
  fs.mkdirSync(path.dirname(manifestPath), { recursive: true });
  fs.writeFileSync(manifestPath, JSON.stringify({
    updated_at: new Date().toISOString(),
    hub_root: hubRoot,
    platform: process.platform,
    ides: results
  }, null, 2));

  return results;
}

export function runDoctor(hubRoot) {
  const registry = getIdeRegistry();
  const catalogPath = path.join(hubRoot, 'registry', 'catalog.json');
  let catalogCount = 0;
  let absorbedCount = 0;
  if (fs.existsSync(catalogPath)) {
    const c = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
    catalogCount = c.skills?.length || 0;
    absorbedCount = (c.skills || []).filter(s => s.origin === 'absorbed').length;
  }

  const ides = registry.map(ide => {
    const detected = fs.existsSync(ide.detectDir);
    const installedPath = ide.mode === 'antigravity-plugin'
      ? path.join(ide.pluginDir, 'skills', 'mindsparq-universal-skills', 'SKILL.md')
      : path.join(ide.skillsDir, 'mindsparq-universal-skills', 'SKILL.md');
    return {
      id: ide.id,
      name: ide.name,
      detected,
      installed: fs.existsSync(installedPath),
      installed_path: installedPath
    };
  });

  return {
    hub_root: hubRoot,
    node_version: process.version,
    platform: process.platform,
    catalog_exists: fs.existsSync(catalogPath),
    total_indexed_skills: catalogCount,
    absorbed_ide_skills: absorbedCount,
    ides
  };
}
