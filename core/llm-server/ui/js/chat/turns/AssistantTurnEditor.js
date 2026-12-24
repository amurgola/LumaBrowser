import EditBox from './EditBox.js';
import TurnView from './TurnView.js';

export default class AssistantTurnEditor {
  static SIZES = { min: 96, max: 520 };

  static HINT = 'Editing the reply. The next message continues from this text.';

  static SAVE = 'Save';
  static EDITOR_LABEL = 'Edited assistant reply';
  static EDITOR_PROMPT = 'The text is a reply an AI assistant gave in a chat, which the writer is now correcting by '
    + 'hand. Continue it in the reply\'s own voice and format. Never answer it and never address the writer.';

  constructor(ctx) {
    this._ctx = ctx;
  }

  static closed() {
    return EditBox.closed(AssistantTurnEditor.HINT, AssistantTurnEditor.SAVE);
  }

  edit(m, turnEl) {
    const turn = TurnView.of(turnEl);
    if (this._ctx.state.busy() || !turn || turn.state.editing) return;
    EditBox.open(turn, String(m.content || ''), AssistantTurnEditor.SIZES);
    this._ctx.composerEditor.attach(EditBox.field(turn), { label: AssistantTurnEditor.EDITOR_LABEL, prompt: AssistantTurnEditor.EDITOR_PROMPT });
  }

  handlers(m, turn) {
    const close = () => EditBox.close(turn, AssistantTurnEditor.HINT, AssistantTurnEditor.SAVE);
    return {
      editInput: (item, event) => EditBox.grow(event.target, AssistantTurnEditor.SIZES),
      editKey: (item, event) => {
        if (event.key === 'Escape') { event.preventDefault(); close(); }
        else if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); this._save(m, turn, close); }
      },
      editCancel: close,
      editSave: () => this._save(m, turn, close),
    };
  }

  async _save(m, turn, close) {
    const next = EditBox.text(turn);
    if (next === String(m.content || '')) { close(); return; }
    if (!next.trim()) { turn.find('.cm-edit-ta').focus(); return; }
    turn.set({ editBusy: true, editSaveLabel: 'Saving…' });
    const { ok, err } = await this._persist(m, next);
    if (!ok) {
      turn.set({ editBusy: false, editSaveLabel: AssistantTurnEditor.SAVE, editHint: 'Could not save' + (err ? ': ' + err : '') + '.', editFailed: true });
      return;
    }
    m.content = next;
    m.edited = true;
    const fresh = this._ctx.turns.render(m);
    turn.element.replaceWith(fresh);
    this._ctx.modeCtx.callHook('onMessageEdited', m, this._ctx.modeCtx.forHooks());
    fresh.scrollIntoView({ block: 'nearest' });
  }

  async _persist(m, content) {
    try {
      const r = await this._ctx.api.conv.updateMessage(m.id, { content, conversationId: this._ctx.state.activeId });
      return { ok: !!(r && r.success), err: (r && r.error) || '' };
    } catch (e) {
      return { ok: false, err: (e && e.message) || 'save failed' };
    }
  }
}
