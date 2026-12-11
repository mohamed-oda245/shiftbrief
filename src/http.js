// HTTP transport: the same five tools, reachable by any MCP client that speaks Streamable HTTP.
// Stateless by design, so it runs unchanged on a serverless function (see api/mcp.js).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { createServer } from './mcp.js';
import { createStore, storeFromEnv } from './core/store.js';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };

export async function handleMcp(req, res, store) {
  let body = '';
  for await (const chunk of req) body += chunk;
  let parsed;
  try { parsed = body ? JSON.parse(body) : undefined; } catch { res.writeHead(400, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ jsonrpc: '2.0', error: { code: -32700, message: 'Parse error' }, id: null })); }
  const server = createServer(store);
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  res.on('close', () => { transport.close(); server.close(); });
  await server.connect(transport);
  await transport.handleRequest(req, res, parsed);
}

export function createHttpServer({ env = process.env, publicDir = path.join(process.cwd(), 'public') } = {}) {
  const store = storeFromEnv(env);
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/health') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ ok: true, tools: 5 })); }
    if (url.pathname === '/mcp' || url.pathname === '/api/mcp') {
      if (req.method !== 'POST') { res.writeHead(405, { 'content-type': 'application/json', allow: 'POST' }); return res.end(JSON.stringify({ error: 'Use POST for MCP' })); }
      return handleMcp(req, res, store);
    }
    let file = url.pathname === '/' ? '/index.html' : url.pathname;
    const full = path.join(publicDir, path.normalize(file).replace(/^(\.\.[/\\])+/, ''));
    if (fs.existsSync(full) && fs.statSync(full).isFile()) {
      res.writeHead(200, { 'content-type': TYPES[path.extname(full)] || 'application/octet-stream' });
      return fs.createReadStream(full).pipe(res);
    }
    res.writeHead(404, { 'content-type': 'text/plain' }); res.end('Not found');
  });
}

if (process.argv[1] && process.argv[1].endsWith('http.js')) {
  const port = Number(process.env.PORT || 3000);
  createHttpServer().listen(port, () => console.log(`Shiftbrief on http://localhost:${port} (MCP at /mcp)`));
}
