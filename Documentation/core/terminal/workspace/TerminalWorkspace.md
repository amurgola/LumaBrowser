# TerminalWorkspace

`core/terminal/workspace/TerminalWorkspace.js`

The folder a user's terminal starts in when it names none. Without it a terminal opened in the browser started in the
home folder, where a coding agent CLI started in it (Claude Code, Codex, Gemini CLI, opencode, Copilot CLI, aider)
knew nothing about LumaBrowser: not the tab beside it, not the tools, not the MCP server. `luma` learns all of that
through its own hello and is unaffected.

- **Where.** `<userData>/terminal/workspaces/luma-terminal-<n>` ([TerminalServices](../../../app/services/TerminalServices.md)).
  The user data folder, not the app base dir, because in a dev run the base dir is the repository checkout.
- **Slots.** [WorkspaceSlots](WorkspaceSlots.md): a session takes the lowest free slot and gives it back when it is
  closed (or when its shell cannot start). The names are stable so an agent's per-folder state carries over: Claude
  Code asks to trust each new folder and keeps `claude --continue` history per path; Gemini CLI and Codex trust per
  folder too (Gemini can trust the parent `workspaces` folder once). Two open terminals never share a slot, because
  the tab they describe differs.
- **Files.** `AGENTS.md` ([WorkspaceInstructions](WorkspaceInstructions.md)) and the per-CLI files of
  [WorkspaceAgentConfigs](WorkspaceAgentConfigs.md). Each is written only when its text changed. Anything else in the
  folder (a `.claude` folder or session data an agent wrote) is never touched.
- **MCP entry.** `mcpServer()` is `McpServerEntry.build` (the same entry Settings, Connect your agent writes, so dev
  and packaged builds both resolve `mcp-server.js`), with `LUMA_API_PORT` set to the port this run listens on and
  without `LUMA_API_KEY`: these files are plain text any program can read. While the user requires an API key the
  MCP server therefore reports that it has none.
- **First use and approvals.** The folder trusts nothing by itself. In a slot, `claude` first asks to trust the
  folder; once it is trusted, the project MCP server `luma-browser` starts without a second prompt (the owner's
  choice, see [WorkspaceAgentConfigs](WorkspaceAgentConfigs.md)). Tool calls are still confirmed as usual. The trust
  answer is kept per slot folder, which is reused.
- **Server name.** The project server keeps the name `luma-browser`, the one "Connect your agent" writes at user
  scope, so a connected user does not get every tool twice. Until the folder's project server is approved, a
  user-scope `luma-browser` entry is the one Claude Code uses, which in a dev run on another port is the installed app.
- **Tab refresh.** The tab manager's `tabNavigated` and `tabTitleUpdated` events (subscribed once, when the first
  workspace is prepared) rewrite the files of the sessions docked under that tab, `REFRESH_DELAY_MS` (1 s) after the
  last change. An agent already running keeps the text it loaded; the file tells it how to read the live value.
- **Failure.** A folder that cannot be written is logged, its slot released, and `prepare` answers null: the terminal
  starts in the home folder as before.

[TerminalService](../TerminalService.md) decides when a workspace is used (`_startFolder`).

## Methods

- `new TerminalWorkspace({ rootDir, tabContext, getTabViewManager, apiPort, mcpServer, tools, homeDir, files, timers, log })`.
- `prepare(sessionId, { besideTabId })` -> the slot folder, or null.
- `contains(folder)` -> whether the folder is a slot or inside one.
- `release(sessionId)`: frees the slot; the folder stays.
- `onTabChanged(tabId)`: schedules the rewrite for the sessions docked under the tab.
