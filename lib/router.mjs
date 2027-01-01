import fs from 'node:fs';
import path from 'node:path';

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'for', 'to', 'of', 'in', 'on', 'with',
  'by', 'is', 'are', 'be', 'this', 'that', 'from', 'as', 'at', 'it', 'use',
  'when', 'your', 'you', 'how', 'build', 'create', 'make', 'app', 'project'
]);

export function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, ' ')
    .split(/\s+/)
    .filter(t => t.length >= 2 && !STOP_WORDS.has(t));
}

export function loadCatalog(hubRoot) {
  const catalogPath = path.join(hubRoot, 'registry', 'catalog.json');
  if (!fs.existsSync(catalogPath)) {
    return { version: '1.0.0', generated_at: null, total_skills: 0, domains: {}, skills: [] };
  }
  return JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
}

export function routeQuery(hubRoot, query, options = {}) {
  const top = Math.max(1, Math.min(25, Number(options.top || 3)));
  const domainFilter = options.domain ? String(options.domain).toLowerCase() : null;
  const catalog = loadCatalog(hubRoot);
  const qTokens = tokenize(query);
  if (qTokens.length === 0) {
    return { query, total_indexed: catalog.skills.length, matches: [] };
  }

  const candidates = domainFilter
    ? catalog.skills.filter(s => s.domain === domainFilter)
    : catalog.skills;

  const N = Math.max(1, candidates.length);
  const df = new Map();
  const docs = candidates.map(skill => {
    const tokens = tokenize(`${skill.id} ${skill.name} ${skill.domain} ${skill.description} ${(skill.tags || []).join(' ')}`);
    const tf = new Map();
    for (const t of tokens) tf.set(t, (tf.get(t) || 0) + 1);
    for (const t of tf.keys()) df.set(t, (df.get(t) || 0) + 1);
    return { skill, tf, len: tokens.length || 1 };
  });

  const avgdl = docs.reduce((s, d) => s + d.len, 0) / Math.max(1, docs.length);
  const k1 = 1.5;
  const b = 0.75;

  const scored = [];
  for (const doc of docs) {
    let score = 0;
    for (const qt of qTokens) {
      const freq = doc.tf.get(qt) || 0;
      if (freq > 0) {
        const docFreq = df.get(qt) || 1;
        const idf = Math.log(1 + (N - docFreq + 0.5) / (docFreq + 0.5));
        score += idf * ((freq * (k1 + 1)) / (freq + k1 * (1 - b + b * (doc.len / avgdl))));
      }
      // Exact ID / name boost
      if (doc.skill.id === qt || doc.skill.name === qt) score += 4.0;
      else if (doc.skill.id.includes(qt)) score += 1.25;
    }
    if (score > 0) {
      // Slight boost for core-module, bundled, or absorbed local skills
      if (doc.skill.origin === 'core-module') score *= 1.35;
      else if (doc.skill.origin === 'bundled' || doc.skill.origin === 'absorbed') score *= 1.15;
      scored.push({ ...doc.skill, score: Number(score.toFixed(3)) });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return {
    query,
    total_indexed: catalog.skills.length,
    matches: scored.slice(0, top)
  };
}

export function getSkillContent(hubRoot, skillId) {
  const catalog = loadCatalog(hubRoot);
  const cleanId = String(skillId || '').trim().toLowerCase();
  const entry = catalog.skills.find(s => s.id === cleanId || s.name === cleanId);

  // Also check direct module name
  const modulePath = path.join(hubRoot, 'modules', `${cleanId}.md`);
  if (!entry && fs.existsSync(modulePath)) {
    return {
      found: true,
      id: cleanId,
      origin: 'module',
      path: modulePath,
      content: fs.readFileSync(modulePath, 'utf8')
    };
  }

  if (!entry) {
    return { found: false, id: cleanId, error: `Skill '${cleanId}' not found in catalog.` };
  }

  // 1. Check bundled or absorbed local file inside hubRoot
  if (entry.local_path) {
    const absLocal = path.isAbsolute(entry.local_path)
      ? entry.local_path
      : path.join(hubRoot, entry.local_path);
    if (fs.existsSync(absLocal)) {
      return {
        found: true,
        ...entry,
        path: absLocal,
        content: fs.readFileSync(absLocal, 'utf8')
      };
    }
  }

  // 2. Check workspace source path if present on this machine
  if (entry.source_abs_path && fs.existsSync(entry.source_abs_path)) {
    return {
      found: true,
      ...entry,
      path: entry.source_abs_path,
      content: fs.readFileSync(entry.source_abs_path, 'utf8')
    };
  }

  // 3. Fallback to domain module playbook + metadata summary
  const domainMap = {
    'fullstack-workflow': '01-fullstack-vibe.md',
    'frontend-ui-ux': '02-ui-ux-unslop.md',
    'ai-agents-mcp': '03-ai-agents-mcp.md',
    '3d-gamedev': '04-3d-gamedev.md',
    'security-compliance': '05-security-owasp.md',
    'backend-cli': '06-backend-cli.md',
    'database-data': '07-database-data.md',
    'devops-cloud': '08-devops-cloud.md',
    'testing-qa': '09-testing-qa.md',
    'research-writing': '10-research-writing.md',
    'mobile-dev': '11-mobile-dev.md',
    'marketing-business': '12-business-marketing.md'
  };
  const fallbackModule = path.join(hubRoot, 'modules', domainMap[entry.domain] || '01-fullstack-vibe.md');
  const modText = fs.existsSync(fallbackModule) ? fs.readFileSync(fallbackModule, 'utf8') : '';

  return {
    found: true,
    ...entry,
    note: 'External source file not locally present; returning indexed summary + domain playbook.',
    content: `# ${entry.name}\n\n- **Domain:** ${entry.domain}\n- **Source Repo:** ${entry.source_repo}\n- **Description:** ${entry.description}\n\n---\n\n${modText}`
  };
}
