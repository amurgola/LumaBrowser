export default class SelectMenuRows {
  static FILTER_FROM = 8;

  static fromSelect(select) {
    const rows = [];
    let lastGroup = null;
    let groupKey = '';
    Array.from(select.options).forEach((option, index) => {
      const group = option.parentElement && option.parentElement.tagName === 'OPTGROUP' ? option.parentElement : null;
      if (SelectMenuRows._isHidden(option) || (group && SelectMenuRows._isHidden(group))) return;
      if (group && group !== lastGroup) {
        groupKey = 'group-' + index;
        rows.push(SelectMenuRows._groupRow(group, groupKey));
      }
      lastGroup = group;
      rows.push(SelectMenuRows._optionRow(option, index, group, group ? groupKey : '', select.selectedIndex === index));
    });
    return rows;
  }

  static filter(rows, query) {
    const words = SelectMenuRows._fold(query).split(' ').filter(Boolean);
    if (!words.length) return rows;
    const kept = rows.filter((row) => row.kind === 'option' && SelectMenuRows._matches(row, words));
    const groups = new Set(kept.map((row) => row.groupKey).filter(Boolean));
    return rows.filter((row) => (row.kind === 'group' ? groups.has(row.key) : kept.includes(row)));
  }

  static optionCount(rows) {
    return rows.filter((row) => row.kind === 'option').length;
  }

  static wantsFilter(rows) {
    return SelectMenuRows.optionCount(rows) >= SelectMenuRows.FILTER_FROM;
  }

  static startIndex(rows) {
    const selected = rows.findIndex((row) => SelectMenuRows._isPickable(row) && row.selected);
    return selected >= 0 ? selected : SelectMenuRows.edge(rows, 'first');
  }

  static step(rows, from, delta) {
    const pickable = SelectMenuRows._pickableIndexes(rows);
    if (!pickable.length) return -1;
    const direction = delta < 0 ? -1 : 1;
    const before = pickable.filter((index) => (direction > 0 ? index <= from : index < from)).length;
    const position = direction > 0 ? before - 1 + Math.abs(delta) : before - Math.abs(delta);
    return pickable[Math.max(0, Math.min(pickable.length - 1, position))];
  }

  static edge(rows, which) {
    const pickable = SelectMenuRows._pickableIndexes(rows);
    if (!pickable.length) return -1;
    return which === 'last' ? pickable[pickable.length - 1] : pickable[0];
  }

  static startingWith(rows, text, from) {
    const wanted = SelectMenuRows._fold(text);
    if (!wanted) return -1;
    const pickable = SelectMenuRows._pickableIndexes(rows).filter((index) => SelectMenuRows._fold(rows[index].label).startsWith(wanted));
    if (!pickable.length) return -1;
    const later = pickable.find((index) => index > from);
    return later === undefined ? pickable[0] : later;
  }

  static _groupRow(group, key) {
    return {
      key, kind: 'group', label: SelectMenuRows._text(group.label), note: '', groupKey: '', groupLabel: '',
      index: -1, disabled: true, selected: false, active: false,
    };
  }

  static _optionRow(option, index, group, groupKey, selected) {
    return {
      key: 'option-' + index,
      kind: 'option',
      label: SelectMenuRows._text(option.label || option.textContent),
      note: SelectMenuRows._text(option.title),
      groupKey,
      groupLabel: group ? SelectMenuRows._text(group.label) : '',
      index,
      disabled: option.disabled || !!(group && group.disabled),
      selected,
      active: false,
    };
  }

  static _matches(row, words) {
    const label = SelectMenuRows._fold(row.label);
    const groupWords = SelectMenuRows._fold(row.groupLabel).split(' ');
    return words.every((word) => label.includes(word) || groupWords.some((groupWord) => groupWord.startsWith(word)));
  }

  static _pickableIndexes(rows) {
    return rows.map((row, index) => (SelectMenuRows._isPickable(row) ? index : -1)).filter((index) => index >= 0);
  }

  static _isPickable(row) {
    return row.kind === 'option' && !row.disabled;
  }

  static _isHidden(element) {
    return element.hidden || (element.style && element.style.display === 'none');
  }

  static _text(value) {
    return String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
  }

  static _fold(value) {
    return SelectMenuRows._text(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }
}
