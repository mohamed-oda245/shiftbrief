// stdio transport, for Claude Desktop and any local MCP client:
//   { "mcpServers": { "shiftbrief": { "command": "npx", "args": ["-y", "github:mohamed-oda245/shiftbrief"] } } }
// or, from a clone: { "command": "node", "args": ["/path/to/shiftbrief/src/stdio.js"] }
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createServer } from './mcp.js';
import { storeFromEnv } from './core/store.js';

const store = storeFromEnv(process.env);
const server = createServer(store);
await server.connect(new StdioServerTransport());
console.error(`shiftbrief: ${store.source} board source, 5 tools, ready on stdio`);
