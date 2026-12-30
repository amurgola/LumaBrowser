import ByteFormatter from '../../format/ByteFormatter.js';
import ChatIcons from '../ChatIcons.js';
import TabContext from './TabContext.js';
import RegionStaging from '../region/RegionStaging.js';

export default class AttachmentStrip {
  static MAX_CONTEXT_CHIPS = 12;
  static PREVIEW_MIME = /^image\/(png|jpeg|gif|webp|bmp)$/;
  static REGION_PREVIEW = /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/;

  constructor(ctx) {
    this._ctx = ctx;
  }

  add(files) {
    for (const f of files) this._ctx.state.attachments.push(f);
    this.render();
  }

  addContext(item, focus) {
    if (!item || typeof item !== 'object' || !(item.path || item.text)) return;
    const { state } = this._ctx;
    const same = (c) => c.kind === item.kind && c.path === item.path
      && c.startLine === item.startLine && c.endLine === item.endLine;
    state.context = state.context.filter((c) => !same(c));
    state.context.push({ ...item, id: 'ctx-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7) });
    if (state.context.length > AttachmentStrip.MAX_CONTEXT_CHIPS) state.context = state.context.slice(-AttachmentStrip.MAX_CONTEXT_CHIPS);
    this.render();
    if (focus) this._ctx.composer.focus();
  }

  clearContext() {
    if (!this._ctx.state.context.length) return;
    this._ctx.state.context = [];
    this.render();
  }

  render() {
    const chips = this._chips();
    this._ctx.composer.draw({ chips, chipsShown: chips.length > 0 });
    this._ctx.composer.refreshSendState();
  }

  removeAt(index) {
    if (!Number.isFinite(index)) return;
    this._ctx.state.attachments.splice(index, 1);
    this.render();
  }

  removeContext(id) {
    const { state } = this._ctx;
    state.context = state.context.filter((c) => c.id !== id);
    this.render();
  }

  _chips() {
    const { state } = this._ctx;
    return state.context.map((c) => AttachmentStrip._contextChip(c))
      .concat(state.docsSource === true ? [this._ctx.docs.chip()] : [])
      .concat(state.memoryOn === true ? [this._ctx.memory.chip()] : [])
      .concat(state.attachments.map((f, index) => AttachmentStrip._fileChip(f, index)))
      .concat(state.tabSuggestion ? [this._ctx.tabs.suggestionChip()] : []);
  }

  static contextLabel(c) {
    const name = String(c.path || 'selection').split('/').pop();
    if (c.kind !== 'selection' || !c.startLine) return name;
    return name + ':' + c.startLine + (c.endLine && c.endLine !== c.startLine ? '-' + c.endLine : '');
  }

  static _contextChip(c) {
    return { key: 'ctx:' + c.id, kind: 'context', id: c.id, name: AttachmentStrip.contextLabel(c), title: c.path || '' };
  }

  static _fileChip(f, index) {
    const key = 'att:' + AttachmentStrip._keyOf(f);
    if (f.kind === 'region') return AttachmentStrip._regionChip(f, index, key);
    const size = f.size ? ByteFormatter.bytes(f.size, { zero: '' }) : '';
    const name = f.name || 'attachment';
    const src = AttachmentStrip.previewSrc(f);
    if (src) {
      const regionTitle = f.region ? 'Marked area: ' + (f.region.note || 'no note') + ' (' + RegionStaging.share(f.region.coverage) + '). Click to change' : 'Mark an area to edit';
      return { key, kind: 'image', index, name, size, src, hasRegion: !!f.region, regionTitle };
    }
    const what = f.page ? f.page.url : (f.dashboard ? AttachmentStrip._dashboardTitle(f) : (f.kind || 'file'));
    const classes = [f.page ? 'page' : '', f.dashboard ? 'dashboard' : '', f.error ? 'err' : ''].filter(Boolean).join(' ');
    return {
      key, kind: 'file', index, name, size, classes,
      title: f.error || what + (size ? ' · ' + size : ''),
      iconSrc: f.page ? TabContext.faviconSrc(f.page.favicon) : '',
      icon: ChatIcons[f.page ? 'globe' : (f.dashboard ? 'grid' : (f.kind === 'image' ? 'image' : 'doc'))],
    };
  }

  static _regionChip(f, index, key) {
    const src = typeof f.preview === 'string' && AttachmentStrip.REGION_PREVIEW.test(f.preview) ? f.preview : '';
    return {
      key, kind: 'region', index, src,
      name: f.name || RegionStaging.CHIP_PREFIX + (f.title || 'Image'),
      size: RegionStaging.share(f.coverage),
      title: RegionStaging.describe(f),
    };
  }

  static _keyOf(f) {
    if (!AttachmentStrip._keys.has(f)) AttachmentStrip._keys.set(f, String(++AttachmentStrip._lastKey));
    return AttachmentStrip._keys.get(f);
  }

  static _keys = new WeakMap();

  static _lastKey = 0;

  static previewSrc(f) {
    if (!f || f.kind !== 'image' || f.error || typeof f.base64 !== 'string' || !f.base64) return '';
    const mime = String(f.mime || 'image/png').toLowerCase();
    if (!AttachmentStrip.PREVIEW_MIME.test(mime) || !/^[A-Za-z0-9+/=\s]+$/.test(f.base64)) return '';
    return 'data:' + mime + ';base64,' + f.base64.replace(/\s+/g, '');
  }

  static _dashboardTitle(f) {
    const titles = ((f.dashboard && f.dashboard.widgets) || []).map((w) => w.title).filter(Boolean);
    return titles.length ? 'Dashboard: ' + titles.join(', ') : 'Dashboard';
  }
}
