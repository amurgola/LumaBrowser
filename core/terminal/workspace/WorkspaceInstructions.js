class WorkspaceInstructions {
  static KEY_TOOLS = Object.freeze([
    'browser_get_tabs', 'browser_observe_page', 'browser_get_source', 'browser_navigate',
    'browser_click', 'browser_type', 'browser_screenshot', 'browser_create_tab',
  ]);
  static MCP_CLIENTS = 'Claude Code, Codex, Gemini CLI, opencode and GitHub Copilot CLI';
  static MAX_SUMMARY = 160;
  static DASHES = /[‒-―]/g;

  static text(context) {
    return [
      WorkspaceInstructions._intro(context),
      WorkspaceInstructions._tabSection(context),
      WorkspaceInstructions._browserSection(context),
      WorkspaceInstructions._environmentSection(context),
    ].join('\n\n') + '\n';
  }

  static _intro({ sessionId, homeDir }) {
    return [
      '# LumaBrowser terminal',
      `LumaBrowser generated this folder for the terminal you are running in. It is not a project: LumaBrowser rewrites these files when a terminal opens here and when its tab changes, so keep no work here. The user's own files are elsewhere, under their home folder \`${homeDir}\`; ask which folder they mean before creating or editing files.`,
      `LumaBrowser is a desktop web browser with built-in AI: local models, chat, and tools that read and drive its tabs. This shell is one of its terminals (session \`${sessionId}\`), and you can see and act on the browser through the tools below.`,
    ].join('\n\n');
  }

  static _tabSection({ besideTabId, tab }) {
    const heading = '## The tab beside this terminal';
    if (besideTabId == null) return `${heading}\n\n${WorkspaceInstructions._ownTabText()}`;
    return `${heading}\n\n${WorkspaceInstructions._dockedText(besideTabId, tab)}`;
  }

  static _dockedText(tabId, tab) {
    const lines = [`This terminal is docked under browser tab ${tabId}; "this page" or "the tab" means that tab.`];
    if (tab) lines.push(` When this file was written it showed:\n\n- Title: ${WorkspaceInstructions._oneLine(tab.title) || '(none)'}\n- URL: ${tab.url || '(none)'}\n\nIt may have changed since.`);
    lines.push(` For the live value, look tab ${tabId} up with \`browser_get_tabs\` (or \`GET /api/browser/tabs\`); \`LUMA_TAB_ID\` holds the id too.`);
    return lines.join('');
  }

  static _ownTabText() {
    return 'This terminal is a browser tab of its own, not docked under a page. To find the page the user means, list the tabs with `browser_get_tabs` (or `GET /api/browser/tabs`): this terminal is the `luma://terminal` tab, and among the others the one with the latest `lastActivatedAt` is the tab they looked at last. Ask when it is unclear.';
  }

  static _browserSection(context) {
    const tabRef = context.besideTabId == null ? '<id>' : String(context.besideTabId);
    return [
      '## Acting on the browser',
      WorkspaceInstructions._mcpText(context),
      WorkspaceInstructions._restText(context.port, tabRef),
      `If the \`luma\` command is installed, \`luma docs tools\` and \`luma docs api\` print the full reference. A 401 reply means the user has made the API require a key (Settings, API & MCP): ask them for one, do not guess.`,
    ].join('\n\n');
  }

  static _mcpText({ serverName, besideTabId, tools }) {
    const intro = `Through MCP: this folder configures the \`${serverName}\` MCP server for ${WorkspaceInstructions.MCP_CLIENTS}.${besideTabId == null ? '' : ' Pass the tab id above as `tabId`.'}`;
    const listed = WorkspaceInstructions._keyTools(tools);
    if (!listed.length) return `${intro} Ask the server for its tool list.`;
    return `${intro} Key tools, out of the ${tools.length} it offers:\n\n${listed.map((tool) => `- \`${tool.name}\`: ${WorkspaceInstructions._summary(tool.description)}`).join('\n')}`;
  }

  static _restText(port, tabRef) {
    const base = port ? `http://127.0.0.1:${port}` : 'http://127.0.0.1:$LUMA_API_PORT';
    const call = `{"name": "browser_navigate", "arguments": {"tabId": ${tabRef === '<id>' ? 1 : tabRef}, "url": "https://example.com"}}`;
    return [
      `Without MCP, call the local REST API at ${base} (the port is also in \`LUMA_API_PORT\`):`,
      '',
      '- `GET /api/browser/tabs`: the open tabs.',
      `- \`GET /api/browser/tabs/${tabRef}/source?type=text\`: the visible text of a tab (\`type=markdown\` keeps headings, lists and links).`,
      '- `GET /api/mcp/tools`: every tool with its input schema.',
      `- \`POST /api/mcp/call\` with the JSON body \`${call}\`: run any tool.`,
    ].join('\n');
  }

  static _environmentSection({ sessionId, port, besideTabId }) {
    return [
      '## Environment',
      '',
      `- \`LUMA_TERMINAL\`: this terminal's session id (\`${sessionId}\`).`,
      `- \`LUMA_API_PORT\`: the local API port${port ? ` (\`${port}\`)` : ''}.`,
      `- \`LUMA_TAB_ID\`: the tab this terminal is docked under${besideTabId == null ? '; unset here, because this terminal is a tab of its own' : ` (\`${besideTabId}\`)`}.`,
      '- `TERM_PROGRAM`: `LumaBrowser`.',
    ].join('\n');
  }

  static _keyTools(tools) {
    const byName = new Map((tools || []).map((tool) => [tool.name, tool]));
    return WorkspaceInstructions.KEY_TOOLS.filter((name) => byName.has(name)).map((name) => byName.get(name));
  }

  static _summary(description) {
    const first = WorkspaceInstructions._oneLine(description).split(/(?<=\.)\s/)[0] || '';
    return first.length > WorkspaceInstructions.MAX_SUMMARY ? `${first.slice(0, WorkspaceInstructions.MAX_SUMMARY - 3).trimEnd()}...` : first;
  }

  static _oneLine(text) {
    return String(text || '').replace(WorkspaceInstructions.DASHES, '-').replace(/\s+/g, ' ').trim();
  }
}

module.exports = WorkspaceInstructions;
