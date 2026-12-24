export default class EditBox {
  static markup(cls = '') {
    return `<div class="cm-edit-box${cls ? ' ' + cls : ''}" res-display="editing">`
      + '<textarea class="cm-edit-ta" spellcheck="true" res="editText" res-oninput="res.editInput" res-onkeydown="res.editKey"></textarea>'
      + '<div class="cm-edit-row"><span class="cm-edit-hint" res="editHint" res-style="editFailed ? \'bad\' : \'\'"></span>'
      + '<button class="cm-modal-btn cm-edit-cancel" type="button" res-attr="{ disabled: editBusy }" res-onclick="res.editCancel">Cancel</button>'
      + '<button class="cm-modal-btn primary cm-edit-save" type="button" res-attr="{ disabled: editBusy }" res="editSaveLabel" '
      + 'res-onclick="res.editSave"></button></div></div>';
  }

  static closed(hint, saveLabel) {
    return { editing: false, editText: '', editHint: hint, editFailed: false, editBusy: false, editSaveLabel: saveLabel };
  }

  static open(turn, text, sizes) {
    turn.set({ editing: true, editText: text });
    const textarea = turn.find('.cm-edit-ta');
    EditBox.grow(textarea, sizes);
    textarea.focus();
    textarea.setSelectionRange(textarea.value.length, textarea.value.length);
    turn.find('.cm-edit-box').scrollIntoView({ block: 'nearest' });
  }

  static field(turn) {
    return turn.find('.cm-edit-ta');
  }

  static text(turn) {
    const textarea = turn.find('.cm-edit-ta');
    return textarea ? textarea.value : String(turn.state.editText || '');
  }

  static close(turn, hint, saveLabel) {
    turn.set(EditBox.closed(hint, saveLabel));
  }

  static grow(textarea, sizes) {
    if (!textarea) return;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(Math.max(textarea.scrollHeight, sizes.min), sizes.max) + 'px';
  }
}
