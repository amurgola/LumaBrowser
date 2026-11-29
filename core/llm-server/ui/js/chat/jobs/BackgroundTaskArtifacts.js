export default class BackgroundTaskArtifacts {
  constructor(ctx) {
    this._ctx = ctx;
  }

  show(payload) {
    const { conversationId = null, messageId = null, artifacts = null } = payload || {};
    const { state } = this._ctx;
    if (!conversationId || conversationId !== state.activeId || !messageId || !Array.isArray(artifacts)) return false;
    const message = state.messages.find((m) => m.id === messageId);
    if (!message) return false;
    BackgroundTaskArtifacts.addTo(message, artifacts);
    this._redraw(message);
    return true;
  }

  static addTo(message, artifacts) {
    const rows = artifacts.filter((artifact) => artifact && artifact.id)
      .map((artifact) => ({ id: artifact.id, title: artifact.title || '', type: artifact.type || '' }));
    const toolCalls = message.toolCalls || {};
    message.toolCalls = { ...toolCalls, artifacts: BackgroundTaskArtifacts._joined(toolCalls.artifacts, rows) };
    if (Array.isArray(message.artifacts) && message.artifacts.length) {
      for (const row of BackgroundTaskArtifacts._joined(message.artifacts, rows).slice(message.artifacts.length)) message.artifacts.push(row);
    }
  }

  static _joined(held, rows) {
    const list = Array.isArray(held) ? held : [];
    const known = new Set(list.map((artifact) => artifact && artifact.id));
    const added = rows.filter((row) => !known.has(row.id) && known.add(row.id));
    return [...list, ...added];
  }

  _redraw(message) {
    const { state, els } = this._ctx;
    if (message === state.streamMsg) { this._ctx.stream.scheduleRender(); return; }
    const turn = [...els.scroll.querySelectorAll('.cm-turn.assistant[data-msg-id]')].find((el) => el.dataset.msgId === message.id);
    const asst = turn && turn.querySelector('.cm-asst');
    if (asst) this._ctx.artifactChips.sync(asst, message);
    this._ctx.main.maybeScroll();
  }
}
