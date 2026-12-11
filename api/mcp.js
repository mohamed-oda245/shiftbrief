// Serverless entry for Vercel (Node runtime) and Netlify Functions (v2 style).
// Stateless: one MCP server and transport per request, no session to keep.
import { handleMcp } from '../src/http.js';
import { storeFromEnv } from '../src/core/store.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('allow', 'POST');
    res.end(JSON.stringify({ error: 'Use POST for MCP' }));
    return;
  }
  await handleMcp(req, res, storeFromEnv(process.env));
}
