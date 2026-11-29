# WorkspaceInstructions

`core/terminal/workspace/WorkspaceInstructions.js`

The `AGENTS.md` of a terminal workspace ([TerminalWorkspace](TerminalWorkspace.md)), about 40 lines because every
agent loads it into its context:

- that LumaBrowser generated the folder and rewrites it, that it is not a project, and the user's home folder;
- what LumaBrowser is, and the terminal's session id;
- the tab beside the terminal: for a docked terminal its id, title and URL as of writing and how to read the live
  value (`browser_get_tabs`, `GET /api/browser/tabs`, `LUMA_TAB_ID`); for a terminal that is a tab of its own, that it
  is, and how to find the tab the user means (`browser_get_tabs`, the `luma://terminal` tab, `lastActivatedAt`). The
  tab that was in front when such a terminal opened is not named: it goes stale at the first tab switch;
- the MCP server name and the clients this folder configures, then the `KEY_TOOLS` the app offers right now, each
  with the first sentence of its own description (so the list follows the live registry and tools the user switched
  off for MCP are left out), and the number of tools in all;
- the REST API on the live port: `GET /api/browser/tabs`, `GET /api/browser/tabs/<id>/source?type=text`,
  `GET /api/mcp/tools`, `POST /api/mcp/call` (`{ name, arguments }`), plus `luma docs tools` / `luma docs api`, and
  that a 401 means the user requires a key;
- the `LUMA_*` environment variables and `TERM_PROGRAM`.

Titles and tool descriptions are put on one line with any long dash replaced by a hyphen.

## Methods

- `WorkspaceInstructions.text({ sessionId, besideTabId, tab, port, homeDir, serverName, tools })` -> the Markdown.
