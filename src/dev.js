// Local dev: serves the demo page and the MCP endpoint on one port.
import { createHttpServer } from './http.js';
const port = Number(process.env.PORT || 3000);
createHttpServer().listen(port, () => console.log(`demo  http://localhost:${port}\nMCP   http://localhost:${port}/mcp`));
