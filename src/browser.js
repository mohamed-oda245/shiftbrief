// The demo page's entry point.
//
// It runs the real MCP server and the real MCP client, in the page, over an in-memory transport,
// so a judge can call tools and watch JSON-RPC happen without an account, a key or a server.
// The same createServer() is what src/stdio.js and src/http.js put on a wire.
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { createServer } from './mcp.js';
import { createStore } from './core/store.js';

class LoopbackTransport {
  constructor(label, log) {
    this.label = label;
    this.log = log;
    this.onmessage = undefined;
    this.onclose = undefined;
    this.onerror = undefined;
    this.peer = null;
  }
  async start() {}
  async send(message) {
    this.log.push({ from: this.label, to: this.peer.label, message });
    const peer = this.peer;
    queueMicrotask(() => { try { peer.onmessage?.(message); } catch (e) { peer.onerror?.(e); } });
  }
  async close() {
    this.onclose?.();
    this.peer?.onclose?.();
  }
}

export async function connect({ onMessage } = {}) {
  const log = [];
  const store = createStore();
  const server = createServer(store);
  const clientSide = new LoopbackTransport('client', log);
  const serverSide = new LoopbackTransport('server', log);
  clientSide.peer = serverSide;
  serverSide.peer = clientSide;
  const client = new Client({ name: 'shiftbrief-demo', version: '0.1.0' });
  await server.connect(serverSide);
  await client.connect(clientSide);
  if (onMessage) {
    const push = log.push.bind(log);
    log.push = (...items) => { items.forEach((i) => onMessage(i)); return push(...items); };
  }
  return {
    client,
    store,
    log,
    tools: async () => (await client.listTools()).tools,
    async call(name, args = {}) {
      const res = await client.callTool({ name, arguments: args });
      const text = res.content?.find((c) => c.type === 'text')?.text ?? '';
      let data = null;
      try { data = JSON.parse(text); } catch { data = text; }
      return { data, raw: res, isError: Boolean(res.isError) };
    }
  };
}

if (typeof window !== 'undefined') {
  window.Shiftbrief = { connect };
}
