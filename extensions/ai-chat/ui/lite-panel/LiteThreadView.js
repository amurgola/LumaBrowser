import LiteActionCard from './LiteActionCard.js';
import LiteArtifactCards from './LiteArtifactCards.js';
import LiteMarkdown from './LiteMarkdown.js';
import TaskNoticeView from '../../../../core/llm-server/ui/js/chat/turns/TaskNoticeView.js';

export default class LiteThreadView {
  constructor({ view, messagesEl, api }) {
    this._view = view;
    this._messagesEl = messagesEl;
    this._api = api;
    this._turn = null;
    this._answered = new Set();
    this._nextKey = 0;
  }

  showThread(messages) {
    this._turn = null;
    this._view.set({ rows: messages.map((m) => (m.notice ? this._noticeRow(m) : this._messageRow(m.role, m.content, m))) });
    this.scrollToBottom();
  }

  appendMessage(role, content, extra = {}) {
    this._add(this._messageRow(role, content, extra));
  }

  appendNotice(m) {
    this._add(this._noticeRow(m));
  }

  addArtifacts(messageId, artifacts) {
    const row = messageId ? this._view.state.rows.find((r) => r.msgId === messageId) : null;
    if (!row) return false;
    LiteArtifactCards.addTo(row.artifacts, artifacts);
    this.scrollToBottom();
    return true;
  }

  startTurn() {
    this._answered = new Set();
    this._add({
      key: this._key('turn'), kind: 'turn', runShown: false, runOpen: true, runTitle: 'Working…', runMeta: 'In progress', steps: [],
      msgId: null, msgShown: false, html: '', artifacts: [], stopped: false, errorText: '',
    });
    const rows = this._view.state.rows;
    this._turn = rows[rows.length - 1];
    this._turnKeys = { tools: null, content: null };
  }

  renderTurn(state) {
    const turn = this._turn;
    if (!turn) return;
    const toolsKey = LiteThreadView._toolsKey(state);
    if (state.tools.length > 0 && toolsKey !== this._turnKeys.tools) {
      this._turnKeys.tools = toolsKey;
      this._renderRun(turn, state);
    }
    if (state.assistantMessageId && turn.msgId !== state.assistantMessageId) turn.msgId = state.assistantMessageId;
    if (state.content !== this._turnKeys.content) {
      this._turnKeys.content = state.content;
      turn.html = LiteMarkdown.render(state.content);
    }
    turn.msgShown = !!(state.content || !state.running);
    if (state.aborted && !state.error) turn.stopped = true;
    if (state.error && !turn.errorText) turn.errorText = `Error: ${state.error.message}`;
    this.scrollToBottom();
  }

  answer(button) {
    const card = this._turn ? this._turn.steps.find((step) => step.kind === 'card' && step.buttons.some((b) => b.choice === button.choice)) : null;
    if (card) {
      this._answered.add(card.index);
      for (const b of card.buttons) b.disabled = true;
    }
    return LiteActionCard.answer(this._api, button.choice);
  }

  scrollToBottom() {
    this._view.flush();
    if (this._messagesEl) this._messagesEl.scrollTop = this._messagesEl.scrollHeight;
  }

  static _toolsKey(state) {
    return `${state.running ? 1 : 0}|${state.tools.map((t) => `${t.tool || ''}:${t.status || ''}:${t.summary || ''}`).join('\n')}`;
  }

  _add(row) {
    this._view.state.rows.push(row);
    this.scrollToBottom();
  }

  _key(kind) {
    this._nextKey += 1;
    return `${kind}-${this._nextKey}`;
  }

  _messageRow(role, content, { id = null, artifacts = null } = {}) {
    const row = { key: this._key(role), kind: role === 'user' ? 'user' : 'assistant', msgId: id || null, artifacts: LiteArtifactCards.rows(artifacts) };
    if (role === 'user') row.text = ' ' + content;
    else row.html = LiteMarkdown.render(content || '');
    return row;
  }

  _noticeRow(m) {
    const tasks = TaskNoticeView.tasks(m);
    return {
      key: this._key('notice'),
      kind: 'taskNotice',
      msgId: m.id || null,
      text: [TaskNoticeView.headline(tasks), TaskNoticeView.detail(tasks)].filter(Boolean).join(' · '),
      artifacts: LiteArtifactCards.rows(m.toolCalls && m.toolCalls.artifacts),
    };
  }

  _renderRun(turn, state) {
    turn.runShown = true;
    turn.runTitle = state.running ? 'Working…' : 'Actions';
    turn.runMeta = state.running ? 'In progress' : `${state.tools.length} action${state.tools.length !== 1 ? 's' : ''}`;
    turn.steps = state.tools.map((tool, index) => this._step(tool, index, state.running));
    if (state.tools.some((t) => t.status === 'approval' || t.status === 'takeover')) turn.runOpen = true;
    if (!state.running) turn.runOpen = false;
  }

  _step(tool, index, running) {
    if ((tool.status === 'approval' || tool.status === 'takeover') && running) return LiteActionCard.row(tool, index, this._answered.has(index));
    if (tool.artifactId) return { ...LiteArtifactCards.row({ id: tool.artifactId, title: tool.summary, type: tool.artifactType }), key: `step-${index}` };
    const status = tool.status === 'done' ? 'success' : (tool.status === 'error' ? 'error' : 'running');
    const name = tool.tool || 'preparing…';
    return { key: `step-${index}`, kind: 'step', status, text: tool.summary ? `${name}: ${tool.summary}` : name };
  }
}
