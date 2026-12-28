export default class BuilderChatHooks {
  static MODE_ID = 'site-extension-builder';
  static SAVE_TOOL = 'save_site_extension';
  static CODE_MODE = 'code';
  static MODE_CHANGED = 'luma-mode-changed';
  static TOOL_STEP = 'luma-chat-tool';
  static SWITCH_MODE = 'luma-switch-mode';

  constructor(win) {
    this._win = win;
    this._showingCode = false;
    win.addEventListener(BuilderChatHooks.MODE_CHANGED, (event) => { this._showingCode = !!event && event.detail === BuilderChatHooks.CODE_MODE; });
    win.addEventListener(BuilderChatHooks.TOOL_STEP, (event) => this._onToolStep(event && event.detail));
  }

  hooks() {
    return {
      id: BuilderChatHooks.MODE_ID,
      onOpenConversation: (meta, ctx) => this._onOpen(meta, ctx),
    };
  }

  async _onOpen(meta, ctx) {
    if (!meta || !meta.data || meta.data.openCode !== true || !ctx) return;
    await ctx.setMeta({ data: { openCode: false } });
    await ctx.showCode();
  }

  _onToolStep(detail) {
    if (!this._showingCode || !BuilderChatHooks._isFinishedSave(detail)) return;
    this._win.dispatchEvent(new this._win.CustomEvent(BuilderChatHooks.SWITCH_MODE, { detail: BuilderChatHooks.CODE_MODE }));
  }

  static _isFinishedSave(detail) {
    return !!detail && detail.tool === BuilderChatHooks.SAVE_TOOL && detail.phase === 'done' && detail.success === true;
  }
}
