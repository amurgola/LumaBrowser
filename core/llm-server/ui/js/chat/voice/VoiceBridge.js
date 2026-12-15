import ChatIcons from '../ChatIcons.js';
import ReplyChoices from '../turns/ReplyChoices.js';
import TurnView from '../turns/TurnView.js';

export default class VoiceBridge {
  constructor(ctx) {
    this._ctx = ctx;
    this._ctl = null;
  }

  ensure() {
    if (this._ctl) return this._ctl;
    const factory = this._ctx.collaborators.voiceFactory;
    const api = this._ctx.api;
    if (!factory || !api.voice) return null;
    this._ctl = factory.create({
      api,
      chat: {
        submit: (text) => this._ctx.sender.submit(text),
        abort: () => this._ctx.sender.abort(),
        isStreaming: () => !!this._ctx.state.streaming,
      },
      onReadingChange: (key, readingState) => this._showReading(key, readingState),
    });
    return this._ctl;
  }

  async startConversation() {
    if (this.active()) return false;
    this._ctx.conversation.newChat();
    const ctl = this.ensure();
    if (!ctl) return false;
    await ctl.startNow();
    return ctl.active;
  }

  stopConversation() {
    if (this._ctl) this._ctl.stop();
  }

  active() {
    return !!(this._ctl && this._ctl.active);
  }

  onDelta(text) {
    if (this.active()) { try { this._ctl.onChatDelta(text); } catch (_) {} }
  }

  onTurnDone(aborted) {
    if (!this.active()) return;
    try { if (aborted) this._ctl.onTurnError(); else this._ctl.onTurnDone(); } catch (_) {}
  }

  onTurnError() {
    if (this.active()) { try { this._ctl.onTurnError(); } catch (_) {} }
  }

  canReadAloud() {
    const api = this._ctx.api;
    return !!(this._ctx.collaborators.voiceFactory && api.voice && api.voice.tts);
  }

  readAloud(m, btn) {
    const ctl = this.ensure();
    if (!ctl || typeof ctl.readAloud !== 'function') return;
    ctl.readAloud(ReplyChoices.parse(m.content).text, m.id, btn);
  }

  stopReading() {
    if (this._ctl && typeof this._ctl.stopReading === 'function') this._ctl.stopReading();
  }

  readButton(messageId, readingKey = this._readingKey(), readingState = this._ctl && this._ctl.readingState) {
    const reading = !!messageId && !!readingKey && readingKey === messageId;
    return {
      reading,
      readingState: reading ? (readingState || 'starting') : null,
      speakTitle: reading ? 'Stop reading' : 'Read aloud',
      speakIcon: reading ? ChatIcons.readStop : ChatIcons.readAloud,
    };
  }

  _showReading(readingKey, readingState) {
    document.querySelectorAll('.cm-turn.assistant[data-msg-id]').forEach((element) => {
      const turn = TurnView.of(element);
      if (turn) turn.set(this.readButton(turn.message.id, readingKey, readingState));
    });
  }

  _readingKey() {
    return this._ctl && this._ctl.readingKey ? this._ctl.readingKey : null;
  }
}
