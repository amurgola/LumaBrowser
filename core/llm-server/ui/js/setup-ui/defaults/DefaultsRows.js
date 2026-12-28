export default class DefaultsRows {
  constructor() {
    this._openHelp = new Set();
  }

  isHelpOpen(id) {
    return this._openHelp.has(id);
  }

  select({ id, label, options, value, help = '', disabled = false, formatId = null }) {
    const entries = options || [];
    return { ...this._base('select', id, label, help), options: entries, value: DefaultsRows._shown(entries, value), disabled: disabled === true, formatId };
  }

  static _shown(options, value) {
    const flat = options.flatMap((option) => (Array.isArray(option.options) ? option.options : [option]));
    const wanted = value == null ? '' : String(value);
    if (flat.some((option) => String(option.value) === wanted)) return wanted;
    return flat.length ? String(flat[0].value) : '';
  }

  segmented({ id, label, choices, value, help = '', fwOption = null, fwValue = null }) {
    const picked = value == null ? '' : String(value);
    return {
      ...this._base('segmented', id, label, help),
      value: picked,
      choices: (choices || []).map((choice) => ({
        key: String(choice.id), rowId: id, value: String(choice.id), label: choice.label, title: choice.title || '', active: String(choice.id) === picked,
      })),
      fwOption,
      fwValue,
    };
  }

  toggle({ id, label, checked, caption = '', help = '', note = null, hint = '', fwOption = null, fwValue = null }) {
    const noteText = note && note.text ? String(note.text) : '';
    return {
      ...this._base('toggle', id, label, help),
      checked: checked === true,
      caption: caption && noteText ? `${caption} · ` : caption,
      note: noteText,
      noteWarn: !!(note && note.tone === 'warn'),
      hint,
      actionLabel: '',
      actionTitle: '',
      actionBusy: false,
      fwOption,
      fwValue,
    };
  }

  static setAction(row, action) {
    row.actionLabel = action ? action.label : '';
    row.actionTitle = action ? action.title : '';
    row.actionBusy = false;
  }

  tune({ id, label, tuneRef, help = '' }) {
    return { ...this._base('tune', id, label, help), tuneRef };
  }

  static line(kind, key, fields) {
    return { key, kind, ...fields };
  }

  static grid(key, switches) {
    return { key, kind: 'grid', switches };
  }

  handlers({ find, onChange, onTune = () => {}, onAction = () => {} }) {
    return {
      settingHelp: (row) => this._toggleHelp(row),
      settingChange: (row) => onChange(row),
      settingPick: (choice) => {
        const row = find(choice.rowId);
        if (!row || row.value === choice.value) return;
        DefaultsRows.pick(row, choice.value);
        onChange(row);
      },
      settingTune: (row) => onTune(row),
      settingAction: (row) => onAction(row),
    };
  }

  static pick(row, value) {
    row.value = value;
    for (const choice of row.choices) choice.active = choice.value === value;
  }

  static find(lists, id) {
    for (const list of lists) {
      for (const row of list || []) {
        if (row.id === id) return row;
        const inner = row.kind === 'grid' ? DefaultsRows.find([row.switches], id) : null;
        if (inner) return inner;
      }
    }
    return null;
  }

  static values(lists) {
    const values = {};
    for (const list of lists) {
      for (const row of list || []) {
        if (row.kind === 'grid') Object.assign(values, DefaultsRows.values([row.switches]));
        else if (row.kind === 'toggle') values[row.id] = row.checked;
        else if ('value' in row) values[row.id] = row.value;
      }
    }
    return values;
  }

  _base(kind, id, label, help) {
    return { key: id, kind, id, label, help: help || '', helpOpen: this._openHelp.has(id) };
  }

  _toggleHelp(row) {
    if (this._openHelp.has(row.id)) this._openHelp.delete(row.id); else this._openHelp.add(row.id);
    row.helpOpen = this._openHelp.has(row.id);
  }
}
