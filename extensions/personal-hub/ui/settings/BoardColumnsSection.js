import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import UiParts from '../../../../core/llm-server/ui/js/templates/UiParts.js';
import HubSection from './HubSection.js';
import HubSettingsTemplates from './HubSettingsTemplates.js';

export default class BoardColumnsSection extends HubSection {
  static MY_PART_TITLE = 'A task here is someone else\'s now (in review, say). The assistant stops offering it and counts it as finished for you.';

  static MARKUP = HubSettingsTemplates.heading('Board columns')
    + '<div class="luma-field-help">The lanes of the task board. The key is what agents and trackers refer to; mark the column finished tasks land in as done. Tick "My part is done" on a column where a task is someone else\'s now (in review, say): the assistant stops offering those tasks and counts them as finished for you.</div>'
    + '<div class="ext-mt-8" id="ext-hub-colList" res="columns" res-use="colRow" res-empty="colEmpty" res-container></div>'
    + HubSettingsTemplates.buttons(HubSettingsTemplates.button('Add column', 'addRow', { id: 'ext-hub-colAddBtn' })
      + HubSettingsTemplates.button('Save columns', 'save', { id: 'ext-hub-colSaveBtn', small: false }));

  static ROW = '<div class="ext-form-row-inline ext-mb-8" res-attr="{ \'data-index\': index }">'
    + '<input type="text" class="luma-field-input" data-field="title" placeholder="Title" aria-label="Column title" res-prop="title" res-oninput="res.titleTyped">'
    + '<input type="text" class="luma-field-input" data-field="key" placeholder="key" aria-label="Column key" style="max-width:140px" res-prop="columnKey" res-attr="{ value: columnKey }" res-oninput="res.keyTyped">'
    + '<label class="luma-check"><input type="checkbox" data-field="isDone" res-prop="isDone"> Done</label>'
    + `<label class="luma-check" style="white-space:nowrap" title="${BoardColumnsSection.MY_PART_TITLE}"><input type="checkbox" data-field="myPartDone" res-prop="myPartDone"> My part is done</label>`
    + HubSettingsTemplates.button('Up', 'up', { action: 'up', title: 'Move up', attrs: 'disabled: first' })
    + HubSettingsTemplates.button('Down', 'down', { action: 'down', title: 'Move down', attrs: 'disabled: last' })
    + HubSettingsTemplates.button('Remove', 'remove', { action: 'remove', title: 'Remove column' })
    + '</div>';

  static TEMPLATES = { colRow: BoardColumnsSection.ROW, colEmpty: UiParts.empty('No columns. Add one.', { plain: true }) };

  constructor(tab, { onSaved = () => {} } = {}) {
    super(tab);
    this._onSaved = onSaved;
    this._columns = [];
    this._view = null;
    this._nextRowKey = 0;
  }

  html() {
    return HubSettingsTemplates.host('colSection');
  }

  bind(container) {
    super.bind(container);
    this._view = new ResonantView({
      markup: BoardColumnsSection.MARKUP,
      templates: BoardColumnsSection.TEMPLATES,
      state: { columns: [] },
      handlers: {
        addRow: () => this._addRow(),
        save: () => this._save(),
        titleTyped: (row) => this._titleTyped(row),
        keyTyped: (row) => { row.keyTouched = true; },
        up: (row) => this._move(row, -1),
        down: (row) => this._move(row, 1),
        remove: (row) => this._remove(row),
      },
    }).mount(this.$('colSection'));
  }

  unbind() {
    this._view = null;
    super.unbind();
  }

  columns() {
    return this._columns;
  }

  async load() {
    if (!this._root) return;
    const { columns } = await this.call('listColumns');
    this._columns = (columns || []).map((c) => ({ ...c }));
    if (!this._view) return;
    this._view.set({ columns: this._columns.map((c) => this._row(c)) });
    this._renumber();
  }

  static slug(title) {
    return String(title || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  _row(column) {
    this._nextRowKey += 1;
    return {
      key: `col-${this._nextRowKey}`,
      id: column.id,
      title: column.title || '',
      columnKey: column.key || '',
      isDone: !!column.isDone,
      myPartDone: !!column.myPartDone,
      keyTouched: false,
      index: 0,
      first: false,
      last: false,
    };
  }

  _rows() {
    return this._view.state.columns;
  }

  _renumber() {
    const rows = this._rows();
    rows.forEach((row, index) => Object.assign(row, { index, first: index === 0, last: index === rows.length - 1 }));
    this._view.flush();
  }

  _titleTyped(row) {
    if (!row.keyTouched) row.columnKey = BoardColumnsSection.slug(row.title);
  }

  _move(row, step) {
    const rows = this._rows();
    const index = rows.indexOf(row);
    const other = index + step;
    if (index < 0 || other < 0 || other >= rows.length) return;
    const moved = rows.slice();
    [moved[index], moved[other]] = [moved[other], moved[index]];
    this._view.set({ columns: moved });
    this._renumber();
  }

  _remove(row) {
    this._view.set({ columns: this._rows().filter((candidate) => candidate !== row) });
    this._renumber();
  }

  _addRow() {
    this._rows().push(this._row({ title: '', key: '', isDone: false, myPartDone: false }));
    this._renumber();
    const titles = this.$$('#ext-hub-colList [data-field="title"]');
    if (titles.length) titles[titles.length - 1].focus();
  }

  _payload() {
    const seen = new Set();
    const columns = [];
    for (const row of this._rows()) {
      const title = String(row.title || '').trim() || String(row.columnKey || '').trim();
      if (!title) continue;
      const key = BoardColumnsSection.slug(String(row.columnKey || '').trim() || title);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      columns.push({ id: row.id, key, title, sortOrder: columns.length, isDone: !!row.isDone, myPartDone: !!row.myPartDone });
    }
    return columns;
  }

  async _save() {
    const columns = this._payload();
    if (!columns.length) return this._tab.notify('Keep at least one column.', false);
    return this.act(async () => {
      const reply = await this.call('saveColumns', columns);
      this._onSaved(reply.columns || columns);
    }, 'Columns saved.');
  }
}
