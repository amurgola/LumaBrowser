const os = require('os');
const path = require('path');
const ConfigFile = require('../../shell/harness-connections/ConfigFile');
const McpServerEntry = require('../../shell/settings/McpServerEntry');
const WorkspaceSlots = require('./WorkspaceSlots');
const WorkspaceInstructions = require('./WorkspaceInstructions');
const WorkspaceAgentConfigs = require('./WorkspaceAgentConfigs');

class TerminalWorkspace {
  static REFRESH_DELAY_MS = 1000;
  static TAB_EVENTS = ['tabNavigated', 'tabTitleUpdated'];

  constructor({ rootDir, tabContext, getTabViewManager, apiPort, mcpServer, tools = () => [], homeDir = os.homedir, files = ConfigFile, timers = { setTimeout, clearTimeout }, log = console }) {
    this._rootDir = rootDir;
    this._tabContext = tabContext;
    this._tvm = getTabViewManager;
    this._apiPort = apiPort;
    this._mcpServer = mcpServer;
    this._tools = tools;
    this._homeDir = homeDir;
    this._files = files;
    this._timers = timers;
    this._log = log;
    this._slots = new WorkspaceSlots();
    this._sessions = new Map();
    this._watchedTvm = null;
  }

  prepare(sessionId, { besideTabId = null } = {}) {
    try {
      const dir = path.join(this._rootDir, this._slots.acquire(sessionId));
      this._sessions.set(sessionId, { dir, besideTabId: besideTabId == null ? null : besideTabId, timer: null });
      this._followTabs();
      this._write(sessionId);
      return dir;
    } catch (err) {
      this._log.warn(`[TerminalWorkspace] could not prepare a workspace: ${err.message}`);
      this.release(sessionId);
      return null;
    }
  }

  contains(folder) {
    if (!folder) return false;
    const relative = path.relative(this._rootDir, path.resolve(String(folder)));
    return !!relative && !relative.startsWith('..') && !path.isAbsolute(relative);
  }

  release(sessionId) {
    const session = this._sessions.get(sessionId);
    if (session && session.timer) this._timers.clearTimeout(session.timer);
    this._sessions.delete(sessionId);
    this._slots.release(sessionId);
  }

  onTabChanged(tabId) {
    for (const [sessionId, session] of this._sessions) {
      if (session.besideTabId === tabId) this._scheduleRefresh(sessionId, session);
    }
  }

  _scheduleRefresh(sessionId, session) {
    if (session.timer) this._timers.clearTimeout(session.timer);
    session.timer = this._timers.setTimeout(() => this._refresh(sessionId), TerminalWorkspace.REFRESH_DELAY_MS);
  }

  _refresh(sessionId) {
    const session = this._sessions.get(sessionId);
    if (!session) return;
    session.timer = null;
    try {
      this._write(sessionId);
    } catch (err) {
      this._log.warn(`[TerminalWorkspace] could not refresh ${session.dir}: ${err.message}`);
    }
  }

  _followTabs() {
    const tvm = this._tvm();
    if (!tvm || tvm === this._watchedTvm || typeof tvm.on !== 'function') return;
    this._watchedTvm = tvm;
    for (const event of TerminalWorkspace.TAB_EVENTS) tvm.on(event, (tabId) => this.onTabChanged(tabId));
  }

  _write(sessionId) {
    const session = this._sessions.get(sessionId);
    const files = { 'AGENTS.md': this._instructions(sessionId, session), ...WorkspaceAgentConfigs.files(McpServerEntry.SERVER_NAME, this._server()) };
    for (const [relative, text] of Object.entries(files)) this._writeIfChanged(path.join(session.dir, relative), text);
  }

  _instructions(sessionId, session) {
    return WorkspaceInstructions.text({
      sessionId,
      besideTabId: session.besideTabId,
      tab: session.besideTabId == null ? null : this._tabContext.for(session.besideTabId),
      port: this._apiPort(),
      homeDir: this._homeDir(),
      serverName: McpServerEntry.SERVER_NAME,
      tools: this._tools() || [],
    });
  }

  _server() {
    const entry = this._mcpServer();
    const { LUMA_API_KEY: _withheld, ...env } = entry.env || {};
    const port = this._apiPort();
    return { ...entry, env: port ? { ...env, LUMA_API_PORT: String(port) } : env };
  }

  _writeIfChanged(file, text) {
    if (this._files.readTextOr(file, null) !== text) this._files.writeAtomic(file, text);
  }
}

module.exports = TerminalWorkspace;
