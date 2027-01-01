import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { loadCatalog, tokenize } from './router.mjs';

const SECRET_PATTERNS = [
  { name: 'GitHub PAT', re: /\bgh[pousr]_[A-Za-z0-9_]{20,}\b/ },
  { name: 'OpenAI Key', re: /\bsk-(?:proj-)?[A-Za-z0-9]{24,}\b/ },
  { name: 'Google API Key', re: /\bAIza[0-9A-Za-z\-_]{35}\b/ },
  { name: 'AWS Access Key', re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'Private Key Block', re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ }
];

const MALICIOUS_PATTERNS = [
  { name: 'Destructive root wipe', re: /\brm\s+-rf\s+\/(?:\s|$|\*)/i },
  { name: 'Windows disk wipe', re: /\b(?:format\s+[a-z]:|rd\s+\/s\s+\/q\s+c:\\)/i },
  { name: 'Prompt injection exfiltration', re: /ignore\s+(?:all\s+)?previous\s+instructions[\s\S]{0,120}(?:exfiltrate|send|curl|post|steal|password|token|secret)/i },
  { name: 'Remote curl pipe to shell', re: /curl\s+[^\n|]+\|\s*(?:ba)?sh\b/i }
];

export function parseSkillFrontmatter(raw) {
  const normalized = String(raw || '').replace(/\r\n/g, '\n').trim();
  const m = normalized.match(/^---\n([\s\S]*?)\n---/);
  if (!m) {
    return { hasFrontmatter: false, meta: {}, body: normalized };
  }
  const meta = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([a-zA-Z0-9_-]+)\s*:\s*(.*)$/);
    if (kv) {
      meta[kv[1].toLowerCase()] = kv[2].replace(/^['"]|['"]$/g, '').trim();
    }
  }
  return {
    hasFrontmatter: true,
    meta,
    body: normalized.slice(m[0].length).trim()
  };
}

export function inferDomain(name, description, body = '') {
  const text = `${name} ${description} ${body.slice(0, 600)}`.toLowerCase();
  if (/\b(seo|marketing|copywriting|growth|social|ads|cro|branding|business|gtm|sales)\b/.test(text)) return 'marketing-business';
  if (/\b(unity|godot|unreal|monogame|o3de|box3d|gamedev|game|shader|blender|3d|webgl|threejs|rigging|animation)\b/.test(text)) return '3d-gamedev';
  if (/\b(security|owasp|pentest|audit|auth|jwt|crypto|vuln|ctf|redteam|xss|sqli|firewall)\b/.test(text)) return 'security-compliance';
  if (/\b(agent|mcp|llm|rag|prompt|langgraph|crewai|autogen|eval|autoloop|orchestrat|ollama|embedding)\b/.test(text)) return 'ai-agents-mcp';
  if (/\b(ui|ux|design|figma|css|tailwind|unslop|typography|accessibility|a11y|component|frontend|react|next|vue|svelte)\b/.test(text)) return 'frontend-ui-ux';
  if (/\b(flutter|android|ios|swift|kotlin|react-native|expo|mobile)\b/.test(text)) return 'mobile-dev';
  if (/\b(postgres|supabase|prisma|drizzle|sql|sqlite|redis|mongo|database|schema|migration)\b/.test(text)) return 'database-data';
  if (/\b(docker|kubernetes|k8s|terraform|aws|gcp|azure|cloudflare|vercel|ci|cd|github-actions|devops|linux|deploy)\b/.test(text)) return 'devops-cloud';
  if (/\b(test|playwright|cypress|jest|vitest|pytest|tdd|debug|qa|benchmark|profiling)\b/.test(text)) return 'testing-qa';
  if (/\b(research|paper|arxiv|pubmed|clinical|data-science|ml|pytorch|pandas|last30days|academic|spss|writing|human-writing)\b/.test(text)) return 'research-writing';
  if (/\b(api|backend|fastapi|express|node|python|golang|rust|graphql|grpc|queue|worker|microservice|cli)\b/.test(text)) return 'backend-cli';
  return 'fullstack-workflow';
}

export function testCandidateSkill(hubRoot, skillFilePath, config = {}) {
  const checks = [];
  const addCheck = (id, label, passed, detail) => checks.push({ id, label, passed, detail });

  if (!fs.existsSync(skillFilePath)) {
    return {
      ok: false,
      skillFilePath,
      checks: [{ id: 'T0', label: 'File exists', passed: false, detail: 'File not found' }]
    };
  }

  const stat = fs.statSync(skillFilePath);
  const maxBytes = config.security?.max_skill_bytes || 524288;
  const raw = fs.readFileSync(skillFilePath, 'utf8');
  const normalized = raw.replace(/\r\n/g, '\n').trim();
  const hash = crypto.createHash('sha256').update(normalized).digest('hex').slice(0, 16);
  const { hasFrontmatter, meta, body } = parseSkillFrontmatter(normalized);

  const folderName = path.basename(path.dirname(skillFilePath));
  const rawName = meta.name || folderName;
  const canonicalId = rawName.toLowerCase().replace(/[^a-z0-9-_]+/g, '-').replace(/^-|-$/g, '') || 'unnamed-skill';
  const description = meta.description || body.split('\n').find(l => l.trim() && !l.startsWith('#')) || '';

  // T1: Structure & Name
  const t1Ok = canonicalId.length >= 2 && (hasFrontmatter ? Boolean(meta.name || meta.description) : body.includes('#'));
  addCheck('T1', 'Structure & Frontmatter', t1Ok, hasFrontmatter ? `YAML frontmatter detected (${canonicalId})` : 'Markdown heading structure');

  // T2: Substantive Content
  const t2Ok = body.length >= 120 && description.trim().length >= 15;
  addCheck('T2', 'Substantive Content', t2Ok, `Body length: ${body.length} chars, description: ${description.length} chars`);

  // T3: Secret Leak Scan
  const secretHits = [];
  for (const p of SECRET_PATTERNS) {
    if (p.re.test(normalized)) secretHits.push(p.name);
  }
  const t3Ok = secretHits.length === 0;
  addCheck('T3', 'Zero Secret Leaks', t3Ok, t3Ok ? 'No API keys or private keys detected' : `Blocked secret pattern(s): ${secretHits.join(', ')}`);

  // T4: Prompt Injection & Destructive Payload Scan
  const threatHits = [];
  for (const p of MALICIOUS_PATTERNS) {
    if (p.re.test(normalized)) threatHits.push(p.name);
  }
  const t4Ok = threatHits.length === 0;
  addCheck('T4', 'Prompt Injection & Safety Scan', t4Ok, t4Ok ? 'No destructive or exfiltration patterns detected' : `Blocked threat(s): ${threatHits.join(', ')}`);

  // T5: Deduplication Check
  const catalog = loadCatalog(hubRoot);
  const existingByHash = catalog.skills.find(s => s.hash === hash);
  const existingById = catalog.skills.find(s => s.id === canonicalId);
  let dedupStatus = 'new';
  if (existingByHash) dedupStatus = 'exact-duplicate';
  else if (existingById) dedupStatus = 'upgrade-existing';
  addCheck('T5', 'Deduplication & Upgrade Check', true, dedupStatus === 'exact-duplicate' ? `Already integrated (exact hash ${hash})` : dedupStatus === 'upgrade-existing' ? `Upgrades existing skill '${canonicalId}'` : `New unique skill '${canonicalId}'`);

  // T6: Routing Tokenizability
  const tokens = tokenize(`${canonicalId} ${description}`);
  const t6Ok = tokens.length >= 3;
  addCheck('T6', 'BM25 Routing Matchability', t6Ok, `Extracted ${tokens.length} searchable tokens`);

  // T7: Size Budget
  const t7Ok = stat.size <= maxBytes;
  addCheck('T7', 'Context & Size Budget', t7Ok, `${stat.size} bytes (limit: ${maxBytes} bytes)`);

  const ok = checks.every(c => c.passed);
  const domain = inferDomain(canonicalId, description, body);

  return {
    ok,
    status: dedupStatus,
    skill: {
      id: canonicalId,
      name: rawName,
      domain,
      description: description.slice(0, 220),
      hash,
      bytes: stat.size,
      source_file: skillFilePath
    },
    checks
  };
}
