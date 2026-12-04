import TurnRecorder from './TurnRecorder.js';

export default class HostChatTurnRunner {
  static EXPIRED = 'Pairing expired. Reconnect.';
  static META_EVENT = 'meta';
  static SETTLE_MS = 2000;

  constructor({ api, events }) {
    this._api = api;
    this._events = events;
    this._activeAbort = null;
    this.running = new Set();
    this._endedAt = new Map();
  }

  async chat2(args) {
    const turn = { requestId: args.requestId, convId: args.conversationId || null, asstId: null, recorder: new TurnRecorder() };
    const ac = new AbortController();
    this._activeAbort = ac;
    this._mark(turn, true);
    try {
      const result = await this._api.chat(this._request(turn, args, ac.signal));
      this._emit(turn, 'done', { usage: result && result.usage, finishReason: 'stop', conversationId: turn.convId, assistantMessageId: turn.asstId });
      return this._outcome(turn);
    } catch (e) {
      return this._failed(turn, e);
    } finally {
      this._mark(turn, false);
      if (this._activeAbort === ac) this._activeAbort = null;
    }
  }

  async follow({ conversationId, requestId }) {
    const turn = { requestId, convId: conversationId, asstId: null, recorder: new TurnRecorder() };
    const res = await this._api.conversations.follow(conversationId).catch(() => null);
    if (!res) return false;
    this._mark(turn, true);
    try {
      const result = await this._api.readChat(res, this._handlers(turn));
      this._emit(turn, 'done', { usage: result && result.usage, finishReason: 'stop', conversationId, assistantMessageId: turn.asstId });
    } catch (_) {
      this._emit(turn, 'done', { aborted: true });
    } finally {
      this._mark(turn, false);
    }
    return true;
  }

  chatAbort() {
    if (this._activeAbort) {
      try { this._activeAbort.abort(); } catch (_) {}
    }
    return Promise.resolve();
  }

  _request(turn, args, signal) {
    return {
      hostConversation: true,
      model: args.modelRef,
      messages: args.messages,
      userMessage: args.userMessage,
      regenerateMessageId: args.regenerateMessageId || undefined,
      editMessageId: args.editMessageId || undefined,
      agent: !!args.agent,
      attachments: (args.attachments || []).filter((a) => a && a.kind === 'image' && a.base64),
      reasoningEffort: args.noThink ? 'off' : (args.reasoningEffort || undefined),
      conversationId: args.conversationId || undefined,
      mediaModels: args.mediaModels || undefined,
      choices: args.choicesEnabled === true,
      voice: args.voice === true,
      disabledTools: Array.isArray(args.disabledTools) ? args.disabledTools : undefined,
      signal,
      ...this._handlers(turn),
    };
  }

  _handlers(turn) {
    return {
      onDelta: (text) => this._emit(turn, 'delta', { text }),
      onReasoning: (text) => this._emit(turn, 'reasoning-delta', { text }),
      onEvent: (type, payload) => this._onSideChannel(turn, type, payload),
    };
  }

  _onSideChannel(turn, type, payload) {
    if (type === HostChatTurnRunner.META_EVENT) {
      turn.convId = payload.conversationId || turn.convId;
      turn.asstId = payload.assistantMessageId || turn.asstId;
      this._mark(turn, true);
    }
    turn.recorder.record(type, payload);
    this._emit(turn, type, payload);
  }

  _failed(turn, e) {
    if (e && e.unauthorized) {
      this._emit(turn, 'error', { message: HostChatTurnRunner.EXPIRED });
      throw e;
    }
    if (e && e.name === 'AbortError') {
      this._emit(turn, 'done', { aborted: true, conversationId: turn.convId, assistantMessageId: turn.asstId });
      return this._outcome(turn);
    }
    const message = (e && e.message) || 'request failed';
    this._emit(turn, 'error', { message });
    return { success: false, error: message, conversationId: turn.convId, assistantMessageId: turn.asstId };
  }

  isBusy(conversationId, now = Date.now()) {
    if (this.running.has(conversationId)) return true;
    const ended = this._endedAt.get(conversationId);
    return ended != null && now - ended < HostChatTurnRunner.SETTLE_MS;
  }

  _mark(turn, on) {
    if (!turn.convId) return;
    if (on) {
      this.running.add(turn.convId);
      return;
    }
    this.running.delete(turn.convId);
    this._endedAt.set(turn.convId, Date.now());
  }

  _outcome(turn) {
    return { success: true, conversationId: turn.convId, assistantMessageId: turn.asstId };
  }

  _emit(turn, type, payload) {
    this._events.emit({ requestId: turn.requestId, type, payload });
  }
}
