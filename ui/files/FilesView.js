import ResonantView from '/llm-ui/js/resonant/ResonantView.js';
import FileCrumbs from './FileCrumbs.js';
import FileDetails from './FileDetails.js';
import FileKeys from './FileKeys.js';
import FileRowView from './FileRowView.js';
import FileSort from './FileSort.js';
import FileText from './FileText.js';
import FilesMenu from './FilesMenu.js';

export default class FilesView {
  static TITLE = 'Files';
  static MISSING_BRIDGE = 'This page must run inside a LumaBrowser tab.';
  static SEARCHING = 'Searching...';
  static TRASHED = (name) => `"${name}" was moved to the trash.`;
  static PATH_COPIED = 'Path copied';
  static NEW_FOLDER = 'New folder';
  static NOTICE_MS = 3200;
  static PAGE = 400;
  static MENU_WIDTH = 240;
  static COLUMNS = [
    { id: 'name', label: 'Name' }, { id: 'modified', label: 'Changed' }, { id: 'size', label: 'Size' }, { id: 'kind', label: 'Kind' },
  ];
  static PLACE_ICONS = { home: 'home', desktop: 'desktop', documents: 'documents', downloads: 'downloads', pictures: 'pictures', music: 'music', videos: 'videos' };

  static PLACE = '<button type="button" class="fx-place" res-style="placeClass" res-onclick="res.goPlace" res-attr="{ title: path, \'data-path\': path }">'
    + '<svg class="fx-place-icon" aria-hidden="true"><use res-attr="{ href: icon }"></use></svg>'
    + '<span class="fx-place-label" res-prop="label"></span>'
    + '<span class="fx-place-meta" res-prop="meta" res-attr="{ hidden: !meta }"></span></button>';

  static CRUMB = '<span class="fx-crumb"><svg class="fx-crumb-sep" aria-hidden="true" res-attr="{ hidden: first }"><use href="#fx-act-next"></use></svg>'
    + '<button type="button" class="fx-crumb-btn" res-prop="label" res-style="last ? \'is-last\' : \'\'" res-onclick="res.goCrumb" res-attr="{ title: path }"></button></span>';

  static COLUMN = '<button type="button" class="fx-col" res-style="colClass" res-onclick="res.sort" res-attr="{ \'data-col\': id, \'aria-sort\': ariaSort }">'
    + '<span res-prop="label"></span><svg class="fx-col-arrow" aria-hidden="true"><use res-attr="{ href: arrow }"></use></svg></button>';

  constructor(doc, bridge, address, { now = () => Date.now() } = {}) {
    this._doc = doc;
    this._bridge = bridge;
    this._address = address;
    this._now = now;
    this._home = '';
    this._path = null;
    this._entries = [];
    this._found = null;
    this._foundSorted = false;
    this._sort = { by: 'name', descending: false };
    this._selected = null;
    this._editing = null;
    this._limit = FilesView.PAGE;
    this._load = 0;
    this._searchRun = 0;
    this._total = 0;
    this._behind = false;
    this._noticeTimer = null;
    this._view = new ResonantView({
      templates: { filesPlace: FilesView.PLACE, filesCrumb: FilesView.CRUMB, filesColumn: FilesView.COLUMN, ...FileRowView.TEMPLATES },
      state: {
        places: [], volumes: [], hasVolumes: false, crumbs: [], canGoUp: false, columns: [],
        rows: [], moreText: '', emptyText: '', statusText: '', searching: false,
        query: '', showHidden: false, hiddenLabel: 'Show hidden files',
        details: FileDetails.none(), detailsShown: false,
        menuItems: [], menuShown: false, menuStyle: null,
        notice: '', noticeShown: false,
      },
      handlers: {
        goPlace: (place) => this.show(place.path),
        goCrumb: (crumb) => this.show(crumb.path),
        up: () => this.up(),
        sort: (column) => this._sortBy(column.id),
        filter: () => this._filterChanged(),
        searchKey: (_item, event) => this._searchKey(event),
        newFolder: () => this.newFolder(),
        toggleHidden: () => this._setHidden(!this._view.state.showHidden),
        more: () => this._showMore(),
        select: (row) => this._clicked(row),
        open: (row) => this.open(row.path),
        rowMenu: (row, event) => this._rowMenu(row, event),
        folderMenu: (_item, event) => this._folderMenu(event),
        menu: (item) => this._menuPicked(item.id),
        action: (action) => this._act(action.id, this._selected),
        renameKey: (row, event) => this._renameKey(row, event),
        renameDone: (row) => this._renameTo(row.path, row.draft),
        key: (_item, event) => this._key(event),
        dismiss: (_item, event) => this._dismiss(event),
      },
    });
  }

  async start() {
    this._view.mount(this._doc.body);
    if (!this._bridge) return void this._view.set({ emptyText: FilesView.MISSING_BRIDGE });
    const started = await this._bridge.start({});
    this._takeStart(started || {});
    this._bridge.onEvent((event) => this._onEvent(event));
    this._address.onChange((address) => this.show(address.path || this._home, { select: address.select, record: false }));
    const address = this._address.read();
    await this.show(address.path || this._home, { select: address.select, record: false });
    this._focusList();
  }

  async show(location, { select = null, record = true } = {}) {
    const load = ++this._load;
    const listed = await this._bridge.list({ path: location, base: this._path });
    if (load !== this._load) return;
    if (!listed.success) return this._showFailure(listed, record);
    this._enter(listed, record);
    this._selected = select ? this._pathOfName(select) : null;
    this.render();
    await this._showDetails();
  }

  async refresh() {
    if (!this._path) return;
    const load = ++this._load;
    const listed = await this._bridge.list({ path: this._path });
    if (load !== this._load || !listed.success) return;
    this._behind = false;
    this._takeEntries(listed);
    this.render();
  }

  up() {
    const parent = this._path ? FileCrumbs.parentOf(this._path) : null;
    if (parent) return this.show(parent, { select: FileCrumbs.nameOf(this._path) });
    return undefined;
  }

  async open(filePath, how = 'auto') {
    const entry = this._entryAt(filePath);
    if (!entry) return;
    if (entry.folder) return void await this.show(entry.path);
    const opened = await this._bridge.open({ path: entry.path, how });
    if (!opened || !opened.success) this._say((opened && opened.error) || 'This file could not be opened.');
  }

  async search() {
    const query = String(this._view.state.query || '').trim();
    if (!query || !this._path) return;
    const run = ++this._searchRun;
    this._view.set({ searching: true, statusText: FilesView.SEARCHING });
    const found = await this._bridge.find({ root: this._path, query, hidden: this._view.state.showHidden });
    if (run !== this._searchRun) return;
    this._view.set({ searching: false });
    if (!found.success) return void this._say(found.error);
    this._found = { ...found, query };
    this._foundSorted = false;
    this._limit = FilesView.PAGE;
    this.render();
  }

  async newFolder() {
    if (!this._path) return;
    const made = await this._bridge.createFolder({ parent: this._path, name: this._freeName(FilesView.NEW_FOLDER) });
    if (!made.success) return void this._say(made.error);
    this._leaveSearch();
    this._view.set({ query: '' });
    await this.refresh();
    this._selected = made.path;
    await this._beginRename(made.path);
  }

  render() {
    const visible = this._visible();
    const state = this._view.state;
    this._view.set({
      rows: visible.slice(0, this._limit).map((entry) => this._row(entry)),
      moreText: visible.length > this._limit ? `Show ${Math.min(FilesView.PAGE, visible.length - this._limit)} more` : '',
      emptyText: visible.length ? '' : FileText.empty({ query: String(state.query || '').trim(), searched: !!this._found }),
      statusText: this._statusText(visible.length),
      columns: FilesView.COLUMNS.map((column) => this._column(column)),
    });
  }

  settled() {
    return this._view.settled();
  }

  _takeStart({ home = '', places = [], volumes = [], view = {} }) {
    this._home = home;
    this._places = places;
    this._volumes = volumes;
    this._sort = view.sort || this._sort;
    this._view.set({ showHidden: view.showHidden === true, hiddenLabel: FilesView._hiddenLabel(view.showHidden === true), hasVolumes: volumes.length > 0 });
    this._drawPlaces();
  }

  _enter(listed, record) {
    const moved = listed.path !== this._path;
    this._path = listed.path;
    this._takeEntries(listed);
    this._leaveSearch();
    this._editing = null;
    this._limit = FilesView.PAGE;
    if (record && moved) this._address.push(listed.path);
    else this._address.replace(listed.path);
    this._doc.title = listed.name || FilesView.TITLE;
    this._view.set({
      query: '', searching: false, canGoUp: !!listed.parent, menuShown: false,
      crumbs: FileCrumbs.of(listed.path, { home: this._home }).map((crumb, index, all) => ({ key: crumb.path, ...crumb, first: index === 0, last: index === all.length - 1 })),
    });
    this._drawPlaces();
  }

  _takeEntries(listed) {
    this._entries = listed.entries;
    this._total = listed.truncated ? listed.total : 0;
  }

  _showFailure(listed, record) {
    if (listed.file) return this.show(listed.file.parent, { select: listed.file.name, record });
    this._say(listed.error);
    if (!this._path && this._home) return this.show(this._home, { record: false });
    return undefined;
  }

  _drawPlaces() {
    const current = this._path;
    this._view.set({
      places: (this._places || []).map((place) => FilesView._place(place, `#fx-place-${FilesView.PLACE_ICONS[place.id] || 'folder'}`, '', current)),
      volumes: (this._volumes || []).map((volume) => FilesView._place(volume, '#fx-place-drive', FilesView._free(volume), current)),
    });
  }

  _visible() {
    if (this._found) return this._foundSorted ? FileSort.sort(this._found.matches, this._sort) : this._found.matches;
    const words = FilesView._fold(this._view.state.query).split(/\s+/).filter(Boolean);
    const shown = this._entries.filter((entry) => (this._view.state.showHidden || !entry.hidden) && FilesView._matches(entry.name, words));
    return FileSort.sort(shown, this._sort);
  }

  _statusText(shown) {
    if (!this._path) return '';
    if (this._view.state.searching) return FilesView.SEARCHING;
    if (this._found) return FileText.searchStatus({ found: shown, query: this._found.query, folder: FileCrumbs.nameOf(this._found.root), complete: this._found.complete });
    const showHidden = this._view.state.showHidden;
    const hidden = showHidden ? 0 : this._entries.filter((entry) => entry.hidden).length;
    return FileText.folderStatus({ shown, total: this._entries.length - hidden, hidden, query: String(this._view.state.query || '').trim(), outOf: this._total });
  }

  _row(entry) {
    const where = this._found ? FilesView._tilde(FileCrumbs.parentOf(entry.path) || '', this._home) : '';
    return FileRowView.row(entry, { selected: entry.path === this._selected, editing: entry.path === this._editing, where, now: this._now() });
  }

  _column({ id, label }) {
    const sorted = this._sort.by === id && (!this._found || this._foundSorted);
    const descending = sorted && this._sort.descending;
    return {
      key: id, id, label,
      colClass: `fx-col-${id}${sorted ? ' is-sorted' : ''}`,
      arrow: descending ? '#fx-act-desc' : '#fx-act-asc',
      ariaSort: sorted ? (descending ? 'descending' : 'ascending') : null,
    };
  }

  _sortBy(id) {
    const again = this._sort.by === id && (!this._found || this._foundSorted);
    this._sort = { by: id, descending: again ? !this._sort.descending : false };
    this._foundSorted = !!this._found;
    this._bridge.setView({ sort: { by: this._sort.by, descending: this._sort.descending } });
    this.render();
  }

  _setHidden(showHidden) {
    this._view.set({ showHidden, hiddenLabel: FilesView._hiddenLabel(showHidden) });
    this._bridge.setView({ showHidden });
    this.render();
  }

  _filterChanged() {
    this._leaveSearch();
    this._limit = FilesView.PAGE;
    this.render();
    return this._catchUp();
  }

  _catchUp() {
    return this._behind ? this.refresh() : undefined;
  }

  _searchKey(event) {
    if (event.key === 'Enter') return void this.search();
    if (event.key !== 'Escape') return;
    this._view.set({ query: '' });
    this._filterChanged();
  }

  _leaveSearch() {
    this._searchRun += 1;
    this._found = null;
    this._view.set({ searching: false });
  }

  _showMore() {
    this._limit += FilesView.PAGE;
    this.render();
  }

  _clicked(row) {
    this._view.set({ menuShown: false });
    return this._select(row.path);
  }

  async _select(filePath) {
    if (filePath === this._selected) return;
    this._selected = filePath;
    this._markSelected();
    await this._showDetails();
  }

  _markSelected() {
    for (const row of this._view.state.rows) {
      const entry = this._entryAt(row.path);
      if (entry) row.rowClass = FileRowView.rowClass(entry, row.path === this._selected);
    }
  }

  async _showDetails() {
    const entry = this._entryAt(this._selected);
    if (!entry) return void this._view.set({ detailsShown: false, details: FileDetails.none() });
    const where = FilesView._tilde(FileCrumbs.parentOf(entry.path) || '', this._home);
    this._view.set({ detailsShown: true, details: FileDetails.of(entry, null, { where, now: this._now() }) });
    if (entry.folder) return;
    const looked = await this._bridge.preview({ path: entry.path });
    if (this._selected !== entry.path || !looked || !looked.success) return;
    this._view.set({ details: FileDetails.of(looked.entry, looked.preview, { where, now: this._now() }) });
  }

  _rowMenu(row, event) {
    event.preventDefault();
    this._select(row.path);
    this._openMenu(event, FilesMenu.forEntry({ folder: row.folder }));
  }

  _folderMenu(event) {
    event.preventDefault();
    if (FilesView._onRow(event.target)) return;
    this._openMenu(event, FilesMenu.forFolder({ showHidden: this._view.state.showHidden }));
  }

  _openMenu(event, items) {
    const win = this._doc.defaultView;
    const left = Math.max(4, Math.min(event.clientX, win.innerWidth - FilesView.MENU_WIDTH - 4));
    const top = Math.max(4, Math.min(event.clientY, win.innerHeight - items.length * 30 - 12));
    this._view.set({ menuItems: items, menuShown: true, menuStyle: `left: ${left}px; top: ${top}px; width: ${FilesView.MENU_WIDTH}px;` });
  }

  _menuPicked(id) {
    this._view.set({ menuShown: false });
    return this._act(id, this._selected);
  }

  _act(id, filePath) {
    const actions = {
      open: () => this.open(filePath),
      'open-tab': () => this.open(filePath, 'tab'),
      'open-system': () => this.open(filePath, 'system'),
      terminal: () => this._bridge.openTerminal({ path: filePath }),
      reveal: () => this._bridge.reveal({ path: filePath }),
      'copy-path': () => this._copyPath(filePath),
      rename: () => this._beginRename(filePath),
      trash: () => this._trash(filePath),
      'new-folder': () => this.newFolder(),
      'terminal-here': () => this._bridge.openTerminal({ path: this._path }),
      'reveal-folder': () => this._bridge.reveal({ path: this._path }),
      'copy-folder-path': () => this._copyPath(this._path),
      'toggle-hidden': () => this._setHidden(!this._view.state.showHidden),
    };
    const needsEntry = !['new-folder', 'terminal-here', 'reveal-folder', 'copy-folder-path', 'toggle-hidden'].includes(id);
    if (!actions[id] || (needsEntry && !filePath)) return undefined;
    return actions[id]();
  }

  async _copyPath(filePath) {
    const copied = await this._bridge.copyPath({ path: filePath });
    if (copied && copied.success) this._say(FilesView.PATH_COPIED);
  }

  async _trash(filePath) {
    const entry = this._entryAt(filePath);
    if (!entry) return;
    const trashed = await this._bridge.trash({ path: filePath });
    if (!trashed.success) return void this._say(trashed.error);
    this._forget(filePath);
    this._say(FilesView.TRASHED(entry.name));
    await this._showDetails();
  }

  _forget(filePath) {
    this._entries = this._entries.filter((entry) => entry.path !== filePath);
    if (this._found) this._found = { ...this._found, matches: this._found.matches.filter((entry) => entry.path !== filePath) };
    if (this._selected === filePath) this._selected = null;
    this.render();
  }

  async _beginRename(filePath) {
    const entry = this._entryAt(filePath);
    if (!entry) return;
    this._editing = filePath;
    this._limit = Math.max(this._limit, this._visible().findIndex((candidate) => candidate.path === filePath) + 1);
    this.render();
    await this._view.settled();
    const box = this._doc.querySelector('.fx-rename');
    if (!box) return void this._endRename();
    box.focus();
    const dot = entry.folder ? -1 : entry.name.lastIndexOf('.');
    box.setSelectionRange(0, dot > 0 ? dot : entry.name.length);
  }

  _renameKey(row, event) {
    if (event.key === 'Enter') return void this._renameTo(row.path, row.draft);
    if (event.key === 'Escape') this._endRename();
  }

  async _renameTo(filePath, name) {
    if (this._editing !== filePath) return;
    this._editing = null;
    const renamed = await this._bridge.rename({ path: filePath, name: String(name || '') });
    if (!renamed.success) {
      this._say(renamed.error);
      return void await this._beginRename(filePath);
    }
    this._selected = renamed.path;
    await this.refresh();
    if (this._found) await this.search();
    await this._showDetails();
  }

  _endRename() {
    this._editing = null;
    this.render();
    return this._catchUp();
  }

  _key(event) {
    const action = FileKeys.action(event);
    if (!action) return;
    event.preventDefault();
    if (action === 'escape') return void this._view.set({ menuShown: false });
    if (action === 'parent') return void this.up();
    if (['previous', 'next', 'first', 'last'].includes(action)) return void this._step(action);
    this._act(action, this._selected);
  }

  async _step(action) {
    const rows = this._view.state.rows;
    if (!rows.length) return;
    const at = rows.findIndex((row) => row.path === this._selected);
    const to = { first: 0, last: rows.length - 1, previous: Math.max(0, at - 1), next: Math.min(rows.length - 1, at + 1) }[action];
    await this._select(rows[at === -1 ? 0 : to].path);
    await this._view.settled();
    const picked = this._doc.querySelector('.fx-row.is-selected');
    if (picked && typeof picked.scrollIntoView === 'function') picked.scrollIntoView({ block: 'nearest' });
  }

  _dismiss(event) {
    this._view.set({ menuShown: false });
    if (!event || !FilesView._onList(event.target) || FilesView._onRow(event.target)) return;
    this._selected = null;
    this._markSelected();
    this._showDetails();
  }

  _onEvent(event) {
    if (!event || event.type !== 'changed' || event.path !== this._path) return;
    if (this._editing || this._found) return void (this._behind = true);
    this.refresh().then(() => { if (this._selected && !this._entryAt(this._selected)) this._dismissGone(); });
  }

  _dismissGone() {
    this._selected = null;
    this._showDetails();
  }

  _entryAt(filePath) {
    if (!filePath) return null;
    const pool = this._found ? [...this._found.matches, ...this._entries] : this._entries;
    return pool.find((entry) => entry.path === filePath) || null;
  }

  _pathOfName(name) {
    const entry = this._entries.find((candidate) => candidate.name === name);
    return entry ? entry.path : null;
  }

  _freeName(base) {
    const taken = new Set(this._entries.map((entry) => entry.name.toLowerCase()));
    for (let number = 1; ; number++) {
      const name = number === 1 ? base : `${base} ${number}`;
      if (!taken.has(name.toLowerCase())) return name;
    }
  }

  _focusList() {
    const list = this._doc.getElementById('fxScroll');
    if (list) list.focus();
  }

  _say(text) {
    const win = this._doc.defaultView;
    this._view.set({ notice: text || '', noticeShown: !!text });
    win.clearTimeout(this._noticeTimer);
    this._noticeTimer = win.setTimeout(() => { this._view.state.noticeShown = false; }, FilesView.NOTICE_MS);
  }

  static _place(place, icon, meta, current) {
    return { key: place.path, path: place.path, label: place.label, icon, meta, placeClass: place.path === current ? 'is-current' : '' };
  }

  static _free(volume) {
    return volume.freeBytes == null ? '' : `${FileText.size({ folder: false, size: volume.freeBytes })} free`;
  }

  static _hiddenLabel(showHidden) {
    return showHidden ? 'Hide hidden files' : 'Show hidden files';
  }

  static _tilde(folder, home) {
    return home && (folder === home || folder.startsWith(`${home}${FileCrumbs.separatorOf(folder)}`)) ? `~${folder.slice(home.length)}` : folder;
  }

  static _matches(name, words) {
    const folded = FilesView._fold(name);
    return words.every((word) => folded.includes(word));
  }

  static _fold(text) {
    return String(text || '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
  }

  static _onList(target) {
    return !!target && typeof target.closest === 'function' && !!target.closest('.fx-scroll');
  }

  static _onRow(target) {
    return !!target && typeof target.closest === 'function' && !!target.closest('.fx-row');
  }
}
