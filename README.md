# Shiftbrief

[![tests](https://github.com/mohamed-oda245/shiftbrief/actions/workflows/tests.yml/badge.svg)](https://github.com/mohamed-oda245/shiftbrief/actions/workflows/tests.yml)

Shift handover for Jira, as MCP tools any agent can call.

Shift handover is where context dies. The outgoing shift knows what is blocked, who they are waiting on and what moved in the last eight hours. The incoming shift gets a Jira board and re-reads it. Shiftbrief turns a Jira project into a handover brief an agent can query as a tool, and lets the outgoing shift write the reason a ticket is where it is, so the next shift inherits the reason and not just the status.

It is an MCP server, not another dashboard. Five tools, a small deterministic rules engine, and a web page that runs the same server in your browser so you can call it without an account.

## Try it in 60 seconds

Open the demo page. It loads the clinic board and builds the brief on its own: four buckets, every item carrying the rule that put it there. Add a handover note and watch it appear in the delta.

Locally:

```bash
npm install
npm start          # page on http://localhost:3000, MCP endpoint on http://localhost:3000/mcp
```

## Connect an MCP client

Claude Desktop or any MCP client, over stdio, from a clone:

```json
{
  "mcpServers": {
    "shiftbrief": {
      "command": "node",
      "args": ["/absolute/path/to/shiftbrief/src/stdio.js"]
    }
  }
}
```

Over HTTP instead: `npm start`, then point the client at `http://localhost:3000/mcp`. The endpoint is stateless Streamable HTTP and answers with plain JSON, so the same handler runs unchanged inside a serverless function: `import { handleMcp } from './serve.js'` and call it from your function.

## The five tools

| tool | input | what it returns |
| --- | --- | --- |
| `list_boards` | none | boards this server can read, how many issues each holds, when the last handover was |
| `get_shift_brief` | `board`, optional `shift_hours` | four buckets, counts, and every item with the rule that put it there |
| `get_delta_since_last_handover` | `board` | new, moved, closed, reassigned, commented |
| `add_handover_note` | `board`, `issue_key`, `note`, optional `author` | the recorded note, and where it was stored |
| `search_issues` | `board`, `query` | matching issues |

## How the brief is decided

An issue lands in the first bucket whose rule matches, so nothing is double counted, and every line carries the rule code and one plain sentence of reason.

| bucket | rule code | fires when |
| --- | --- | --- |
| waiting on others | `blocked_status` | the status says blocked |
| waiting on others | `waiting_label` | the status says waiting, or the issue carries the `waiting` label |
| needs action now | `stale_in_progress` | in progress with no update for 48 hours or more |
| needs action now | `high_priority_idle` | High or Highest priority, in progress, untouched for longer than the shift |
| at risk | `due_soon` | due within 3 days and not done |
| at risk | `unassigned_critical` | Highest priority with nobody assigned |
| at risk | `stalled_five_days` | in progress and untouched for 5 days |
| changed this shift | `updated_inside_window` | updated inside the current shift |

Why rules and not a language model: a handover brief that invents a fact is worse than no brief. Deterministic rules give the same answer to two people looking at the same board, cost nothing per query, need no API key, and can be checked by a person reading the reason line. The thresholds are at the top of the rules section in `shiftbrief.js` and covered by tests.

## Demo data versus a real Jira

The demo page runs on two seeded boards, a clinic operations board and a release board, and says so on the screen. Nothing on the page is fetched from a live Jira.

The Jira adapter in `shiftbrief.js` (section 3) is the live source, written against Jira Cloud REST v3: it reads a project with `/rest/api/3/search` and writes a handover note as a real issue comment. **It has not been run against a live Jira.** No Jira credentials were used during the build window, so that adapter is the one piece of this project that is written but unexercised. Set `JIRA_BASE_URL`, `JIRA_EMAIL` and `JIRA_API_TOKEN` and the server uses it instead of the seeded boards; treat the first run as a test, not as production.

Handover notes written on the seeded boards live in memory for the browser session, which the page says when you add one. Against a real Jira the note is a comment on the issue and persists.

## Architecture

```
board source            rules engine            MCP tools               clients
seeded boards     ->  buildBrief()      ->  list_boards           ->  Claude Desktop (stdio)
Jira REST v3          buildDelta()          get_shift_brief          any MCP client (HTTP)
                      store.addNote()       get_delta_...            the demo page (in-page)
                                            add_handover_note
                                            search_issues
```

Four files, each with one job:

- `shiftbrief.js` the board shape, the rules engine, the delta engine, the two board sources, the five tools as one table with plain JSON Schemas, and a small JSON-RPC dispatcher. No SDK, no framework, no build step.
- `serve.js` binds that tool table to the official MCP SDK for the two transports: stdio (`node serve.js --stdio`) and stateless HTTP (`node serve.js`), plus `handleMcp(req, res)` for a serverless function.
- `app.js` the demo page: a minimal MCP client speaking JSON-RPC to the same dispatcher in the browser, plus the page logic. Plain ES modules, loaded straight from `index.html`. Nothing is compiled.
- `shiftbrief.test.js` the tests.

No database, no queue, no framework, no bundler, and no build step at all. The page you open is the source you read.

## Tests

`npm test` runs the Node test runner: 17 tests, run on every push by the workflow in `.github/workflows/tests.yml` so the count cannot quietly age, covering every rule and its threshold, the precedence that keeps an issue in one bucket, the delta windows, the five tools over a real MCP client, the write path showing up in the next delta, and the error a bad board id returns. The run is recorded in `BUILD_LOG.md`.

## Limits, and what is deliberately not here

- No authentication and no multi-tenant isolation. It reads one board source per process.
- No language model summaries. That is a design choice, not an omission.
- No history: the delta compares against a fixed handover window, not a stored chain of handovers.
- No Arabic interface yet, though the board that motivated this is bilingual.
- The demo page is static and runs the server in your browser; it is not a hosted MCP endpoint. Use `npm start`, or put `handleMcp` behind a serverless function, for a real one.

## Built during the Agent Stack 48 window

Everything here was written between 11 December 2026 18:00 Cairo and the submission deadline, for lablab Agent Stack 48, under Tools & Toolkits for AI Agents and the Human+Tech Week special track. `BUILD_LOG.md` records what was written when.
