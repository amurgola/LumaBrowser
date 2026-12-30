import SelectMenuKeys from './SelectMenuKeys.js';
import SelectMenuPlacement from './SelectMenuPlacement.js';
import SelectMenuRows from './SelectMenuRows.js';
import SelectMenuView from './SelectMenuView.js';

export default class SelectMenu {
  static NATIVE = '[data-native-select], .cm-live-root, .monaco-editor, .opengridjs-grid';
  static OPEN_ATTRIBUTE = 'data-select-open';
  static TYPE_AHEAD_MS = 700;
  static SHOWN_FRAMES = 2;

  static CAPTURED = ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'dblclick', 'contextmenu',
    'mousemove', 'keydown', 'keypress', 'keyup', 'input', 'focusin'];

  static REST_OF_PRESS = ['mousedown', 'pointerup', 'mouseup', 'click'];

  static INSTALLED = Symbol.for('luma.selectMenu');

  static install(doc = document, { covered = null } = {}) {
    if (!doc[SelectMenu.INSTALLED]) doc[SelectMenu.INSTALLED] = new SelectMenu(doc)._listen();
    const menu = doc[SelectMenu.INSTALLED];
    if (covered) menu._covered = covered;
    return menu;
  }

  constructor(doc) {
    this._doc = doc;
    this._win = doc.defaultView;
    this._covered = null;
    this._view = new SelectMenuView(doc);
    this._open = null;
    this._swallowing = null;
    this._onEvent = (event) => this._route(event);
    this._onWindowBlur = (event) => { if (event.target === this._win) this.close({ refocus: false }); };
  }

  get isOpen() {
    return this._open !== null;
  }

  get select() {
    return this._open ? this._open.select : null;
  }

  takes(select) {
    if (!select || select.tagName !== 'SELECT' || select.multiple || select.size > 1 || select.disabled) return false;
    if (select.closest(SelectMenu.NATIVE)) return false;
    return !this._isTouchOnly();
  }

  open(select, { text = '' } = {}) {
    if (!this.takes(select)) return false;
    this.close({ refocus: false });
    this._begin(select);
    this._show();
    this._focusList();
    if (text) this._typeInto(text);
    this._follow();
    return true;
  }

  close({ refocus = true } = {}) {
    if (!this._open) return;
    const { select, title } = this._open;
    this._end();
    this._view.hide();
    if (title !== null && !select.hasAttribute('title')) select.setAttribute('title', title);
    if (refocus && select.isConnected) select.focus({ preventScroll: true });
    select.removeAttribute(SelectMenu.OPEN_ATTRIBUTE);
  }

  _listen() {
    for (const type of SelectMenu.CAPTURED) this._win.addEventListener(type, this._onEvent, true);
    this._win.addEventListener('blur', this._onWindowBlur);
    return this;
  }

  _route(event) {
    if (this._swallows(event)) return;
    if (!this._open) this._routeClosed(event);
    else this._routeOpen(event);
  }


  _routeClosed(event) {
    const select = SelectMenu._selectOf(event);
    if (!select || !this.takes(select)) return;
    if (event.type === 'mousedown' && event.button === 0) this._openFrom(event, select, '');
    if (event.type === 'keydown') {
      const opening = SelectMenuKeys.opening(event);
      if (opening) this._openFrom(event, select, opening.text);
    }
  }

  _openFrom(event, select, text) {
    event.preventDefault();
    if (event.type === 'keydown') event.stopImmediatePropagation();
    select.focus({ preventScroll: true });
    this.open(select, { text });
  }


  _routeOpen(event) {
    const inside = this._view.contains(event.target);
    const onSelect = SelectMenu._selectOf(event) === this._open.select;
    if (event.type === 'focusin') return this._onFocus(inside, onSelect);
    if (event.type.startsWith('key')) return this._onKey(event, inside || onSelect);
    if (event.type === 'input') return this._onInput(event, inside);
    return this._onPointer(event, inside, onSelect);
  }

  _onFocus(inside, onSelect) {
    if (!inside && !onSelect) this.close({ refocus: false });
  }

  _onKey(event, ours) {
    if (!ours) return;
    event.stopImmediatePropagation();
    if (event.type !== 'keydown') return;
    const intent = SelectMenuKeys.intent(event, { filtering: this._open.filtering, typing: this._isTypingAhead() });
    if (!intent) return;
    if (intent.kind !== 'leave') event.preventDefault();
    this._act(intent);
  }

  _act(intent) {
    if (intent.kind === 'close') this.close();
    else if (intent.kind === 'leave') this.close();
    else if (intent.kind === 'pick') this._pickActive();
    else if (intent.kind === 'move') this._moveTo(SelectMenuRows.step(this._open.rows, this._activeIndex(), intent.delta));
    else if (intent.kind === 'edge') this._moveTo(SelectMenuRows.edge(this._open.rows, intent.which));
    else if (intent.kind === 'type') this._typeAhead(intent.text);
  }

  _onInput(event, inside) {
    if (!inside) return;
    event.stopImmediatePropagation();
    this._filter(event.target.value);
  }

  _onPointer(event, inside, onSelect) {
    if (inside) return this._onPointerInside(event);
    if (onSelect) return this._onPointerOnSelect(event);
    if (event.type === 'pointerdown' || event.type === 'mousedown') this._dismissWith(event);
    return undefined;
  }

  _onPointerInside(event) {
    event.stopImmediatePropagation();
    const key = this._view.keyAt(event.target);
    if (event.type === 'mousedown' && event.target !== this._view.input) event.preventDefault();
    if (event.type === 'mousemove' && key && key !== this._open.activeKey && this._isPickable(key)) this._setActive(key, { scroll: false });
    if (event.type === 'click' && key && this._isPickable(key)) this._pick(key);
  }

  _onPointerOnSelect(event) {
    if (event.type !== 'mousedown') return;
    event.preventDefault();
    this.close();
  }

  _dismissWith(event) {
    this._swallowing = event.type;
    if (event.type === 'mousedown') event.preventDefault();
    event.stopImmediatePropagation();
    this.close();
  }

  _swallows(event) {
    if (!this._swallowing) return false;
    const startsPress = event.type === 'pointerdown' || event.type === this._swallowing;
    if (startsPress) this._swallowing = null;
    if (startsPress || !SelectMenu.REST_OF_PRESS.includes(event.type)) return false;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (event.type === 'click') this._swallowing = null;
    return true;
  }


  _begin(select) {
    const allRows = SelectMenuRows.fromSelect(select);
    this._open = {
      select, allRows, rows: allRows, filtering: SelectMenuRows.wantsFilter(allRows), query: '', activeKey: '',
      typed: '', typedAt: 0, anchor: null, shownFrames: 0, frame: 0, observer: null, title: select.getAttribute('title'),
    };
    select.removeAttribute('title');
    select.setAttribute(SelectMenu.OPEN_ATTRIBUTE, '');
    this._watchOptions();
  }

  _end() {
    const { frame, observer } = this._open;
    this._open = null;
    if (frame) this._win.cancelAnimationFrame(frame);
    if (observer) observer.disconnect();
  }

  _show() {
    const { select, rows, filtering } = this._open;
    this._view.show(SelectMenu._parentFor(select, this._doc), { rows, filterShown: filtering, label: SelectMenu._nameOf(select) });
    this._place();
    this._setActive(SelectMenu._keyAt(rows, SelectMenuRows.startIndex(rows)));
  }

  _focusList() {
    const target = this._open.filtering ? this._view.input : this._view.list;
    target.focus({ preventScroll: true });
  }

  _typeInto(text) {
    if (!this._open.filtering) return this._typeAhead(text);
    this._view.input.value = text;
    return this._filter(text);
  }


  _filter(query) {
    const open = this._open;
    open.query = query;
    open.rows = SelectMenuRows.filter(open.allRows, query);
    this._view.setRows(open.rows);
    const index = query.trim() ? SelectMenuRows.edge(open.rows, 'first') : SelectMenuRows.startIndex(open.rows);
    this._place();
    this._setActive(SelectMenu._keyAt(open.rows, index));
  }

  _typeAhead(text) {
    const open = this._open;
    const now = Date.now();
    const continued = now - open.typedAt < SelectMenu.TYPE_AHEAD_MS;
    const sameLetter = continued && open.typed.split('').every((letter) => letter === text);
    const growsWord = continued && !sameLetter;
    open.typed = growsWord ? open.typed + text : text;
    open.typedAt = now;
    this._moveTo(SelectMenuRows.startingWith(open.rows, open.typed, growsWord ? this._activeIndex() - 1 : this._activeIndex()));
  }

  _isTypingAhead() {
    return this._open.typed !== '' && Date.now() - this._open.typedAt < SelectMenu.TYPE_AHEAD_MS;
  }

  _moveTo(index) {
    if (index >= 0) this._setActive(this._open.rows[index].key);
  }

  _setActive(key, options) {
    this._open.activeKey = key;
    this._view.setActive(key, options);
  }

  _activeIndex() {
    return this._open.rows.findIndex((row) => row.key === this._open.activeKey);
  }

  _isPickable(key) {
    const row = this._open.rows.find((candidate) => candidate.key === key);
    return !!row && row.kind === 'option' && !row.disabled;
  }

  _watchOptions() {
    if (typeof this._win.MutationObserver !== 'function') return;
    const open = this._open;
    open.observer = new this._win.MutationObserver(() => {
      if (this._open !== open) return;
      const activeKey = open.activeKey;
      open.allRows = SelectMenuRows.fromSelect(open.select);
      this._offerFilterFor(open.allRows);
      this._filter(open.query);
      if (this._isPickable(activeKey)) this._setActive(activeKey);
    });
    open.observer.observe(open.select, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['label', 'disabled', 'hidden', 'title'] });
  }

  _offerFilterFor(rows) {
    const open = this._open;
    if (open.filtering || !SelectMenuRows.wantsFilter(rows)) return;
    open.filtering = true;
    this._view.showFilter();
    this._focusList();
  }


  _pickActive() {
    if (this._open.activeKey && this._isPickable(this._open.activeKey)) this._pick(this._open.activeKey);
    else this.close();
  }

  _pick(key) {
    const { select, rows } = this._open;
    const row = rows.find((candidate) => candidate.key === key);
    this.close();
    if (select.selectedIndex === row.index) return;
    select.selectedIndex = row.index;
    const Event = this._win.Event;
    select.dispatchEvent(new Event('input', { bubbles: true }));
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }


  _place() {
    const anchor = this._anchor();
    const viewport = { width: this._win.innerWidth, height: this._win.innerHeight };
    const covered = this._covered ? this._covered() : null;
    this._view.place(SelectMenuPlacement.place({ anchor, viewport, content: this._view.measure(), covered }));
  }

  _anchor() {
    const box = this._open.select.getBoundingClientRect();
    if (!SelectMenu._isHiddenBox(box) || !this._open.anchor) this._open.anchor = { left: box.left, top: box.top, bottom: box.bottom, width: box.width };
    return this._open.anchor;
  }

  _follow() {
    const open = this._open;
    if (typeof this._win.requestAnimationFrame !== 'function') return;
    open.frame = this._win.requestAnimationFrame(() => {
      if (this._open !== open) return;
      if (!open.select.isConnected || open.select.disabled || this._wasHiddenByThePage()) { this.close({ refocus: false }); return; }
      const before = open.anchor;
      const now = this._anchor();
      if (before !== now && (before.left !== now.left || before.top !== now.top || before.width !== now.width)) this._place();
      this._follow();
    });
  }

  _wasHiddenByThePage() {
    const open = this._open;
    const hidden = SelectMenu._isHiddenBox(open.select.getBoundingClientRect());
    if (!hidden) open.shownFrames += 1;
    return hidden && open.shownFrames >= SelectMenu.SHOWN_FRAMES;
  }

  _isTouchOnly() {
    if (typeof this._win.matchMedia !== 'function') return false;
    return this._win.matchMedia('(pointer: coarse)').matches && !this._win.matchMedia('(any-pointer: fine)').matches;
  }

  static _selectOf(event) {
    const target = event.composedPath ? event.composedPath()[0] : event.target;
    return target && target.tagName === 'SELECT' ? target : null;
  }

  static _parentFor(select, doc) {
    return select.closest('dialog[open]') || doc.body;
  }

  static _nameOf(select) {
    return String(select.getAttribute('aria-label') || SelectMenu._labelText(select)).replace(/\s+/g, ' ').trim().slice(0, 80);
  }

  static _labelText(select) {
    if (!select.labels || !select.labels[0]) return '';
    const copy = select.labels[0].cloneNode(true);
    copy.querySelectorAll('select').forEach((inner) => inner.remove());
    return copy.textContent;
  }

  static _isHiddenBox(box) {
    return box.width === 0 && box.height === 0;
  }

  static _keyAt(rows, index) {
    return index >= 0 ? rows[index].key : '';
  }
}
