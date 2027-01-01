#!/usr/bin/env node
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import readline from 'node:readline';
import { routeQuery, getSkillContent, loadCatalog } from '../lib/router.mjs';
import { ingestSkillFile } from '../lib/ingestor.mjs';
import { runDoctor } from '../lib/installer.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const HUB_ROOT = process.env.MSQ_SKILLS_HOME || path.resolve(__dirname, '..');

const TOOLS = [
  {
    name: 'msq_route',
    description: 'Route a task description to the top 1-3 matching specialist skills from the 4,425+ MindSparQ Universal Skills catalog.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Concise description of the task' },
        top: { type: 'number', description: 'Number of matches (default 3)' },
        domain: { type: 'string', description: 'Optional domain filter' }
      },
      required: ['query']
    }
  },
  {
    name: 'msq_get',
    description: 'Load the full SKILL.md or domain module instructions for a given skill ID.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Skill ID or module name' }
      },
      required: ['id']
    }
  },
  {
    name: 'msq_search',
    description: 'Search across all indexed skills and 134 DESIGN.md systems.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        top: { type: 'number' }
      },
      required: ['query']
    }
  },
  {
    name: 'msq_ingest',
    description: 'Run the 7-point Quality & Security Test Suite on a new candidate skill and integrate it if tests pass.',
    inputSchema: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'Absolute path to candidate skill folder or SKILL.md' },
        mode: { type: 'string', enum: ['auto-on-pass', 'prompt'], description: 'Integration mode' }
      },
      required: ['path']
    }
  },
  {
    name: 'msq_status',
    description: 'Get health, total indexed skills, domains, and IDE sync status of MindSparQ Universal Skills.',
    inputSchema: {
      type: 'object',
      properties: {}
    }
  }
];

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n');
}

async function handleRequest(req) {
  const { id, method, params } = req;
  if (method === 'initialize') {
    return send({
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: { name: 'mindsparq-universal-skills', version: '1.0.0' }
      }
    });
  }
  if (method === 'notifications/initialized') return;
  if (method === 'tools/list') {
    return send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
  }
  if (method === 'tools/call') {
    const name = params?.name;
    const args = params?.arguments || {};
    let payload;
    try {
      if (name === 'msq_route') payload = routeQuery(HUB_ROOT, args.query, { top: args.top || 3, domain: args.domain });
      else if (name === 'msq_search') payload = routeQuery(HUB_ROOT, args.query, { top: args.top || 10 });
      else if (name === 'msq_get') payload = getSkillContent(HUB_ROOT, args.id);
      else if (name === 'msq_ingest') payload = await ingestSkillFile(HUB_ROOT, args.path, { mode: args.mode || 'auto-on-pass', source: 'mcp-ingest' });
      else if (name === 'msq_status') {
        const doc = runDoctor(HUB_ROOT);
        const cat = loadCatalog(HUB_ROOT);
        payload = { ...doc, domains: cat.domains };
      } else {
        throw new Error(`Unknown tool: ${name}`);
      }
      return send({
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }]
        }
      });
    } catch (err) {
      return send({
        jsonrpc: '2.0',
        id,
        result: {
          isError: true,
          content: [{ type: 'text', text: err.message || String(err) }]
        }
      });
    }
  }
  if (id !== undefined) {
    send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
  }
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', line => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    const req = JSON.parse(trimmed);
    handleRequest(req);
  } catch {
    // ignore malformed lines
  }
});
