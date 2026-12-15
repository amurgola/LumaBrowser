import ChatIcons from '../ChatIcons.js';
import TurnTimings from './TurnTimings.js';
import UsageMeter from '../composer/UsageMeter.js';
import Clipboard from '../../dom/Clipboard.js';
import AttachmentParser from '../../markdown/AttachmentParser.js';

export default class TurnActions {
  static SNIPPET_MAX = 90;

  static FLASH_MS = 1400;

  static COPY = '<button class="cm-act" data-tact="copy" res-style="copyDone ? \'done\' : \'\'" res-attr="{ title: copyTitle }" '
    + 'res="copyIcon" res-html res-onclick="res.copy"></button>';

  static PAGER = '<span style="display:contents" res="pager" res-use="turnPager" res-container></span>';

  static PAGER_ROW = '<div class="cm-variants">'
    + '<button class="cm-act" data-tact="vprev" res-attr="{ title: item.previousTitle, disabled: item.index <= 1 }" '
    + 'res-onclick="res.previousVersion" res-onmouseover="res.peekPrevious">‹</button>'
    + '<span class="cm-var-lbl" res-prop="label" res-attr="{ title: item.what }"></span>'
    + '<button class="cm-act" data-tact="vnext" res-attr="{ title: item.nextTitle, disabled: item.index >= item.count }" '
    + 'res-onclick="res.nextVersion" res-onmouseover="res.peekNext">›</button></div>';

  static TEMPLATES = { turnPager: TurnActions.PAGER_ROW };

  static PEEK_IDLE = { previousTitle: 'Previous version', nextTitle: 'Next version' };

  static SPEAK = '<button class="cm-act" data-tact="speak" res-display="speakShown" res-style="reading ? \'reading\' : \'\'" '
    + 'res-attr="{ title: speakTitle, \'data-reading\': readingState }" res="speakIcon" res-html res-onclick="res.speak"></button>';

  static ASSISTANT_MARKUP = '<div class="cm-actions" res-display="actionsShown && !editing">' + TurnActions.COPY
    + `<button class="cm-act" data-tact="retry" title="Regenerate" res-onclick="res.regenerate">${ChatIcons.retry}</button>`
    + TurnActions.SPEAK
    + '<button class="cm-act" data-tact="edit" title="Edit this reply and continue from it" res-display="editable" '
    + `res-onclick="res.edit">${ChatIcons.edit}</button>`
    + '<span class="cm-act-speed" res-display="speedText" res="speedText" res-attr="{ title: speedTitle }"></span>'
    + TurnActions.PAGER + '</div>'
    + '<div class="cm-meta-row" res-display="tokensText && !live"><span class="cm-act-tok" res="tokensText" res-attr="{ title: tokensTitle }"></span>'
    + '<span class="cm-act-tok cm-act-ctx" res-display="contextText" res="contextText" res-attr="{ title: contextTitle }"></span></div>';

  static USER_MARKUP = '<div class="cm-actions" res-display="!editing">' + TurnActions.PAGER + TurnActions.COPY
    + '<button class="cm-act" data-tact="edit" title="Edit and resend (Up arrow in an empty reply box)" res-display="editable" '
    + `res-onclick="res.edit">${ChatIcons.edit}</button></div>`;

  constructor(ctx) {
    this._ctx = ctx;
  }

  static resting() {
    return { copyIcon: ChatIcons.copy, copyDone: false, copyTitle: 'Copy' };
  }

  model(m) {
    const { state } = this._ctx;
    const live = m === state.streamMsg;
    const speed = TurnTimings.pill(m.timings);
    return {
      live,
      actionsShown: !live,
      editable: !!(m.id && !state.streaming && state.isNewestMessage(m)),
      speakShown: !live && this._ctx.voice.canReadAloud(),
      ...this._ctx.voice.readButton(m.id),
      speedText: speed ? speed.text : '',
      speedTitle: speed ? speed.title : '',
      ...TurnActions._pager(m),
      ...this._tokens(m),
    };
  }

  static userModel(m) {
    return { editable: !!m.id, ...TurnActions._pager(m) };
  }

  handlers(m, turn, editor) {
    return {
      copy: () => this._copy(m, turn),
      regenerate: () => this._ctx.sender.regenerate(m),
      speak: (item, event) => {
        const button = event && event.target && event.target.closest ? event.target.closest('[data-tact="speak"]') : null;
        if (button) this._ctx.voice.readAloud(m, button);
      },
      edit: () => editor.edit(m, turn.element),
      previousVersion: () => this.navVariant(m, -1),
      nextVersion: () => this.navVariant(m, 1),
      peekPrevious: () => this._peek(m, turn, -1),
      peekNext: () => this._peek(m, turn, 1),
    };
  }

  async navVariant(m, delta) {
    const { api, state } = this._ctx;
    if (state.busy()) return;
    const tgt = (m.variantIndex || 1) + delta;
    if (tgt < 1 || tgt > m.variantCount) return;
    const list = await this._variants(m);
    const pick = list[tgt - 1];
    if (!pick || !pick.id) return;
    try { await api.conv.setVariant(pick.id); } catch (_) {}
    if (state.activeId) this._ctx.conversation.open(state.activeId);
  }

  static snippet(text) {
    const flat = String(text || '').replace(/\s+/g, ' ').trim();
    return flat.length > TurnActions.SNIPPET_MAX ? flat.slice(0, TurnActions.SNIPPET_MAX - 1) + '…' : (flat || '(empty)');
  }

  static _pager(m) {
    if (!(m.variantCount > 1 && m.variantGroup)) return { pager: [] };
    const index = m.variantIndex || 1;
    const count = m.variantCount;
    return { pager: [{
      key: 'pager', index, count, label: index + ' / ' + count,
      what: m.role === 'user'
        ? 'Version ' + index + ' of ' + count + ' of this prompt. Each version keeps its own replies.'
        : 'Answer ' + index + ' of ' + count,
      ...TurnActions.PEEK_IDLE, ...(m._peekTitles || {}),
    }] };
  }

  _tokens(m) {
    const none = { tokensText: '', tokensTitle: '', contextText: '', contextTitle: '' };
    if (!m.tokensIn && !m.tokensOut) return none;
    const num = UsageMeter.num;
    const row = {
      ...none,
      tokensText: '↑' + num(m.tokensIn || 0) + ' ↓' + num(m.tokensOut || 0) + ' tok',
      tokensTitle: 'This turn used ' + (m.tokensIn || 0) + ' input + ' + (m.tokensOut || 0) + ' output tokens',
    };
    const u = this._ctx.state.lastUsage;
    if (!this._isLastAnswer(m) || !u || !u.window) return row;
    const used = (m.tokensIn || 0) + (m.tokensOut || 0);
    const pct = Math.min(100, Math.round((used / u.window) * 100));
    row.contextText = pct + '% · ' + num(used) + '/' + num(u.window) + ' ctx';
    row.contextTitle = used + ' of ' + u.window + ' context tokens used (' + pct + '%)';
    return row;
  }

  _isLastAnswer(m) {
    const msgs = this._ctx.state.messages;
    return msgs[msgs.length - 1] === m
      || (msgs.length >= 2 && msgs[msgs.length - 1].role === 'user' && msgs[msgs.length - 2] === m);
  }

  async _variants(m) {
    try {
      const r = await this._ctx.api.conv.variants(m.variantGroup);
      return (r && r.success && r.variants) || [];
    } catch (_) {
      return [];
    }
  }

  async _peek(m, turn, delta) {
    const key = delta < 0 ? 'previousTitle' : 'nextTitle';
    const done = turn.peeked || (turn.peeked = new Set());
    if (!m.variantGroup || done.has(key)) return;
    done.add(key);
    const list = await this._variants(m);
    const other = list[(m.variantIndex || 1) - 1 + delta];
    if (!other) return;
    const text = m.role === 'user' ? AttachmentParser.parse(other.content).text : String(other.content || '');
    m._peekTitles = { ...(m._peekTitles || {}), [key]: (delta < 0 ? 'Previous version: ' : 'Next version: ') + TurnActions.snippet(text) };
    turn.set(TurnActions._pager(m));
  }

  _copy(m, turn) {
    const text = m.role === 'user' ? AttachmentParser.parse(m.content).text : m.content;
    Clipboard.copyText(text).then((ok) => {
      turn.set({ copyIcon: ok ? ChatIcons.check : ChatIcons.x, copyDone: ok, copyTitle: ok ? '' : 'Copy failed: the clipboard is unavailable' });
      setTimeout(() => turn.set({ copyIcon: ChatIcons.copy, copyDone: false, copyTitle: 'Copy' }), TurnActions.FLASH_MS);
    });
  }
}
