import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';

export default class ToolSlotEditor {
  static NEW_SLOT = { key: '', label: '', description: '', required: false, secret: false };

  static REMOVE_ICON = '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M3 3l6 6M9 3l-6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';

  static MARKUP = '<div class="tf-slots"><div class="luma-field-label">Config slots</div>'
    + '<div class="tf-slots-list"><div class="tf-hint" res-display="slots.length === 0">No config slots.</div>'
    + '<div class="tf-slot-rows" res-prop="slots" res-use="tfSlot"></div></div>'
    + UiParts.button({ label: '+ Add config slot', on: 'addSlot', tone: 'link' })
    + '</div>';

  static ROW = '<div class="tf-slot-row">'
    + '<input class="luma-input" placeholder="key" res-prop="slotKey">'
    + '<input class="luma-input" placeholder="label" res-prop="label">'
    + '<label class="tf-check"><input type="checkbox" res-prop="required"> required</label>'
    + '<label class="tf-check"><input type="checkbox" res-prop="secret"> secret</label>'
    + UiParts.iconButton({ iconHtml: ToolSlotEditor.REMOVE_ICON, name: 'Remove field', on: 'removeSlot' })
    + '</div>';

  static TEMPLATES = { tfSlot: ToolSlotEditor.ROW };

  static _nextKey = 0;

  static rows(slots) {
    return (slots || []).map((slot) => ToolSlotEditor._row(slot));
  }

  static newRow() {
    return ToolSlotEditor._row({ ...ToolSlotEditor.NEW_SLOT });
  }

  static slots(rows) {
    return rows.map((row) => ({ ...row.slot, key: String(row.slotKey || '').trim(), label: row.label, required: row.required === true, secret: row.secret === true }));
  }

  static _row(slot) {
    ToolSlotEditor._nextKey += 1;
    return {
      key: 'slot' + ToolSlotEditor._nextKey,
      slotKey: slot.key || '',
      label: slot.label || '',
      required: !!slot.required,
      secret: !!slot.secret,
      slot: { ...slot },
    };
  }
}
