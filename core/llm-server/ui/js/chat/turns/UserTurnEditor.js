import EditBox from './EditBox.js';
import TurnView from './TurnView.js';
import AttachmentParser from '../../markdown/AttachmentParser.js';

export default class UserTurnEditor {
  static SIZES = { min: 44, max: 320 };

  static HINT = 'Sending starts a new branch. The original stays in the pager.';

  static SEND = 'Send';
  static EDITOR_LABEL = 'Edited chat message';

  constructor(ctx) {
    this._ctx = ctx;
  }

  static closed() {
    return EditBox.closed(UserTurnEditor.HINT, UserTurnEditor.SEND);
  }

  edit(m, turnEl) {
    const turn = TurnView.of(turnEl);
    if (this._ctx.state.busy() || !turn || turn.state.editing) return;
    EditBox.open(turn, AttachmentParser.parse(m.content).text, UserTurnEditor.SIZES);
    this._ctx.composerEditor.attach(EditBox.field(turn), { label: UserTurnEditor.EDITOR_LABEL });
  }

  handlers(m, turn) {
    const close = () => EditBox.close(turn, UserTurnEditor.HINT, UserTurnEditor.SEND);
    return {
      editInput: (item, event) => EditBox.grow(event.target, UserTurnEditor.SIZES),
      editKey: (item, event) => {
        if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); }
        else if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); this._send(m, turn); }
      },
      editCancel: close,
      editSave: () => this._send(m, turn),
    };
  }

  _send(m, turn) {
    const next = EditBox.text(turn).trim();
    if (!next) { turn.find('.cm-edit-ta').focus(); return; }
    turn.set({ editBusy: true });
    this._ctx.sender.resend(m, next);
  }
}
