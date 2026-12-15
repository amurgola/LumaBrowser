import ChatIcons from '../ChatIcons.js';
import PendingQueue from './PendingQueue.js';
import ComposerStrip from '../composer/ComposerStrip.js';
import ResonantView from '../../resonant/ResonantView.js';

export default class PendingMessages extends ComposerStrip {
  static ORDER = 30;
  static WAITING = 'Sent one at a time, as soon as the model is free.';
  static HELD = 'On hold: the last reply stopped before it finished.';

  static MARKUP = '<div class="cm-pending-head">'
    + '<span class="cm-pending-title" res="pendingTitle"></span>'
    + '<span class="cm-pending-note" res="pendingNote"></span>'
    + '<button class="cm-pending-send" type="button" res-display="pendingHeld" res-onclick="res.sendNext" '
    + 'res-attr="{ \'data-pending-send\': pendingHeld ? true : null, disabled: !pendingCanSend }">Send next</button>'
    + '</div>'
    + '<ol class="cm-pending-list" res="pendingItems" res-use="pendingItem" res-container></ol>';

  static ITEM = '<li class="cm-pending-item" res-attr="{ \'data-pending-id\': id }">'
    + '<span class="cm-pending-text" res-prop="label"></span>'
    + '<span class="cm-pending-extras" res-prop="extras" res-display="extras"></span>'
    + '<button class="cm-pending-btn" type="button" title="Edit: back to the reply box" res-onclick="res.edit" '
    + 'res-attr="{ \'data-pending-edit\': id }">' + ChatIcons.edit + '</button>'
    + '<button class="cm-pending-btn" type="button" title="Remove" res-onclick="res.remove" '
    + 'res-attr="{ \'data-pending-remove\': id }">' + ChatIcons.x + '</button>'
    + '</li>';

  constructor(ctx) {
    super(ctx, 'cm-pending-strip', PendingMessages.ORDER);
    this._queue = new PendingQueue();
  }

  add(text) {
    const { state, sender, composer } = this._ctx;
    const typed = (text || '').trim();
    if (!state.activeId || (!typed && state.attachments.length === 0)) return false;
    this._queue.add(state.activeId, sender.takeStaged(typed));
    composer.clearReplyBox();
    composer.refreshSendState();
    this.paint();
    return true;
  }

  onTurnEnd(conversationId, finished) {
    if (conversationId && finished) this._queue.release(conversationId);
    else if (conversationId && this._queue.list(conversationId).length) this._queue.hold(conversationId);
    this.sendNext();
  }

  sendNext() {
    const { state, sender } = this._ctx;
    const conversationId = state.activeId;
    const ready = conversationId && !state.busy() && state.modelRef && !this._queue.isHeld(conversationId);
    const next = ready ? this._queue.shift(conversationId) : null;
    this.paint();
    if (next) sender.sendStaged(next);
  }

  static label(item) {
    const text = String(item.text || '').replace(/\s+/g, ' ').trim();
    return text || 'Attachments only';
  }

  static extras(item) {
    const count = (Array.isArray(item.attachments) ? item.attachments.length : 0) + (Array.isArray(item.context) ? item.context.length : 0);
    if (!count) return '';
    return count + (count === 1 ? ' attachment' : ' attachments');
  }

  createView() {
    return new ResonantView({
      markup: PendingMessages.MARKUP,
      templates: { pendingItem: PendingMessages.ITEM },
      state: { pendingTitle: '', pendingNote: '', pendingHeld: false, pendingCanSend: false, pendingItems: [] },
      handlers: {
        sendNext: () => this._carryOn(this._ctx.state.activeId),
        edit: (item) => this._edit(item.id),
        remove: (item) => this._remove(item.id),
      },
    });
  }

  viewState() {
    const { state } = this._ctx;
    const conversationId = state.activeId;
    const items = conversationId ? this._queue.list(conversationId) : [];
    if (!items.length) return null;
    const held = this._queue.isHeld(conversationId);
    return {
      pendingTitle: `Queued (${items.length})`,
      pendingNote: held ? PendingMessages.HELD : PendingMessages.WAITING,
      pendingHeld: held,
      pendingCanSend: !state.busy(),
      pendingItems: items.map((item) => ({ key: item.id, id: item.id, label: PendingMessages.label(item), extras: PendingMessages.extras(item) })),
    };
  }

  _remove(itemId) {
    this._queue.remove(this._ctx.state.activeId, itemId);
    this.paint();
  }

  _edit(itemId) {
    this._backToComposer(this._queue.remove(this._ctx.state.activeId, itemId));
    this.paint();
  }

  _carryOn(conversationId) {
    if (this._ctx.state.busy()) return;
    this._queue.release(conversationId);
    this.sendNext();
  }

  _backToComposer(item) {
    if (!item) return;
    const { state, attachments, composer } = this._ctx;
    state.attachments = [...item.attachments, ...state.attachments];
    state.context = [...item.context, ...state.context];
    attachments.render();
    composer.putBack(item.text);
  }
}
