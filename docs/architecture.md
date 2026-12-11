# Architecture

Three layers, and each one has a single job.

**Board source.** `src/sources/demo.js` returns two seeded boards; `src/sources/jira.js` reads a real Jira Cloud project over REST v3 and posts comments. Both return the same issue shape, documented at the top of `src/core/model.js`. `src/core/store.js` is the only thing the tools talk to.

**Decisions.** `src/core/rules.js` turns a board into four buckets. Each issue is tested against named rules in a fixed order, and the first match wins, so an issue appears once and the brief is stable for two people reading the same board. `src/core/delta.js` compares the board against the handover window and splits the changes into new, moved, closed, reassigned and commented.

**Protocol.** `src/mcp.js` registers the five tools on an MCP server. Everything else is a transport: `src/stdio.js` for local clients, `src/http.js` and `api/mcp.js` for HTTP, and `src/browser.js`, which connects the same server to the same client over an in-memory transport inside the demo page. The page therefore exercises the real protocol, not a mock of it: the MCP traffic panel shows the JSON-RPC the page actually sent and received.

Why stateless HTTP: a serverless function gets one request and no session, so the transport is created per request with no session id. That is also why the demo boards are in memory rather than a database: the data is a fixture, and a fixture should not need infrastructure.

What is not here, on purpose: authentication, tenancy, a stored history of handovers, and language model summaries. Each would make the brief harder to check, which is the opposite of the point.
