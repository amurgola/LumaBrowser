import CodeBuildPanel from './CodeBuildPanel.js';
import CodeKickoff from './CodeKickoff.js';
import CodeSetup from './CodeSetup.js';
import Stylesheet from '../../../core/llm-server/ui/js/dom/Stylesheet.js';

export default class CodeChatMode {
  static MODE_ID = 'code';

  static STYLESHEET_ID = 'cm-code-styles';

  static STYLESHEET_URL = '/llm-ui/ext/code-mode/code.css';

  static FILE_EVENTS = ['build:state', 'project:state'];

  constructor() {
    this._panel = new CodeBuildPanel();
    this._setup = null;
  }

  register(registry) {
    Stylesheet.link(CodeChatMode.STYLESHEET_ID, CodeChatMode.STYLESHEET_URL);
    this._setup = new CodeSetup(registry);
    registry.registerMode(this.hooks());
  }

  hooks() {
    return {
      id: CodeChatMode.MODE_ID,
      openSetup: (api, ctx) => this._setup.open(api, ctx),
      startConversation: (api, ctx, data) => CodeChatMode._start(ctx, data),
      onOpenConversation: (meta) => {
        this._panel.setBuild(CodeChatMode._buildOf(meta));
        this._apply(meta);
      },
      applyTheme: (rootEl, meta) => this._apply(meta),
      onLeaveConversation: () => this._leave(),
      onChatEvent: (evt) => this._onChatEvent(evt),
      renderTurnExtras: () => {},
    };
  }

  _apply(meta) {
    this._panel.setBuild(CodeChatMode._buildOf(meta) || this._panel.build);
    this._render();
  }

  _leave() {
    this._panel.setLanes(null);
    this._panel.clear();
  }

  _onChatEvent(evt) {
    if (!evt) return;
    if (evt.type === 'batch:state') {
      this._panel.setLanes(evt.payload && Array.isArray(evt.payload.lanes) ? evt.payload.lanes : null);
    } else if (CodeChatMode.FILE_EVENTS.includes(evt.type)) {
      this._panel.setBuild(evt.payload || null);
    } else {
      return;
    }
    this._render();
  }

  _render() {
    this._panel.ensure();
    this._panel.render();
  }

  static _start(ctx, data) {
    const msg = CodeKickoff.message(data);
    return msg ? CodeChatMode._sendKickoff(ctx, msg) : CodeChatMode._openEditor(ctx, data);
  }

  static _sendKickoff(ctx, msg) {
    try { if (ctx && typeof ctx.sendTurn === 'function') ctx.sendTurn(msg); } catch (_) {}
  }

  static async _openEditor(ctx, data) {
    try {
      await ctx.setTitle(CodeChatMode._folderName(data.projectPath));
      await ctx.showCode();
    } catch (_) {}
  }

  static _folderName(projectPath) {
    return String(projectPath || '').split(/[\\/]/).filter(Boolean).pop() || '';
  }

  static _buildOf(meta) {
    return (meta && meta.data && meta.data.build) || null;
  }
}
