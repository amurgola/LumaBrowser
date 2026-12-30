import SelectMenuRows from '../../select/SelectMenuRows.js';

export default class ModelPickerOptions {
  static ID_PREFIX = 'cmModelOption-';

  static wantsFilter(rows) {
    return rows.filter(ModelPickerOptions._isModel).length >= SelectMenuRows.FILTER_FROM;
  }

  static of(rows) {
    const options = [];
    let group = '';
    let head = '';
    for (const row of rows) {
      if (row.kind === 'group') { group = row.label; head = ''; }
      if (row.kind === 'head') head = row.family + ' ' + row.line;
      if (!ModelPickerOptions._isModel(row)) continue;
      const groupLabel = group + ' ' + head;
      const label = ModelPickerOptions._modelText(row);
      options.push(ModelPickerOptions._option(row, label, groupLabel));
      for (const profile of row.profiles) options.push(ModelPickerOptions._option(profile, profile.name + ' ' + label, groupLabel));
    }
    return options;
  }

  static filter(rows, query) {
    const options = ModelPickerOptions.of(rows);
    const matching = SelectMenuRows.filter(options, query);
    const matches = new Set(matching.map((option) => option.key));
    const models = rows.filter(ModelPickerOptions._isModel)
      .map((row) => ({ ...row, profiles: row.profiles.filter((profile) => matches.has(profile.key)) }))
      .filter((row) => matches.has(row.key) || row.profiles.length);
    return { rows: ModelPickerOptions._underHeadings(rows, models), firstKey: matching.length ? matching[0].key : '' };
  }

  static marked(rows, activeKey) {
    const ids = ModelPickerOptions.ids(rows);
    const mark = (option) => ({ ...option, active: option.key === activeKey, optionId: ids.get(option.key) });
    return rows.map((row) => (ModelPickerOptions._isModel(row)
      ? { ...mark(row), hasProfiles: row.profiles.length > 0, profiles: row.profiles.map(mark) } : row));
  }

  static ids(rows) {
    return new Map(ModelPickerOptions.of(rows).map((option, index) => [option.key, ModelPickerOptions.ID_PREFIX + index]));
  }

  static _underHeadings(rows, models) {
    const kept = new Map(models.map((model) => [model.key, model]));
    const out = [];
    let group = null;
    let head = null;
    for (const row of rows) {
      if (row.kind === 'group') { group = row; head = null; continue; }
      if (row.kind === 'head') { head = row; continue; }
      if (!kept.has(row.key)) continue;
      if (group) out.push(group);
      if (head) out.push(head);
      group = null;
      head = null;
      out.push(kept.get(row.key));
    }
    return out;
  }

  static _isModel(row) {
    return row.kind === 'local' || row.kind === 'remote';
  }

  static _modelText(row) {
    const parts = (row.parts || []).map((part) => part.text);
    return [row.label, row.tuneLabel, ...parts].filter(Boolean).join(' ');
  }

  static _option(row, label, groupLabel) {
    return { key: row.key, ref: row.ref, kind: 'option', label, groupKey: '', groupLabel, selected: row.sel, disabled: false };
  }
}
