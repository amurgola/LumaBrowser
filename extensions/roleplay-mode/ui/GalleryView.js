import CastFaces from './CastFaces.js';
import GalleryArtifacts from './GalleryArtifacts.js';
import OverlayHost from './OverlayHost.js';
import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import RoleplayTemplates from './RoleplayTemplates.js';
import StoryStore from './StoryStore.js';
import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';

export default class GalleryView {
  static CLOSE_ICON = '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M3 3l6 6M9 3l-6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';

  static MARKUP = '<div class="luma-modal luma-modal--lg rp-gallery">'
    + '<div class="rp-gallery-head"><b>Gallery</b><span res="countText"></span>'
    + UiParts.iconButton({ iconHtml: GalleryView.CLOSE_ICON, name: 'Close', on: 'close', cls: 'rp-gallery-x' }) + '</div>'
    + '<div class="luma-empty rp-gallery-empty" res-display="!groups.length">No images yet.</div>'
    + '<div class="rp-gallery-groups" res="groups" res-use="galleryGroup" res-container></div></div>';

  static GROUP = '<div class="rp-gallery-section"><div class="rp-gallery-group" res-prop="name"></div>'
    + '<div class="rp-gallery-grid" res-attr="{ \'data-group\': name }">'
    + '<div class="rp-gallery-cells" res-prop="cells" res-use="galleryCell"></div></div></div>';

  static CELL = '<div class="rp-gallery-cell" res-style="current ? \'current\' : \'\'">'
    + '<img res-attr="{ src: src, title: title }"><div class="rp-gallery-cap" res-prop="caption"></div>'
    + '<div class="rp-gallery-acts">'
    + '<span class="rp-gallery-wear" res-display="wearable">'
    + RoleplayTemplates.turnButton({ label: 'Wear', on: 'wear', title: 'Make this the current outfit' }) + '</span>'
    + RoleplayTemplates.removeButton('remove') + '</div></div>';

  constructor(ctx) {
    this._ctx = ctx;
    this._overlay = new OverlayHost('rp-gallery-overlay');
    this._view = new ResonantView({
      markup: GalleryView.MARKUP,
      templates: { galleryGroup: GalleryView.GROUP, galleryCell: GalleryView.CELL },
      state: { countText: '', groups: [] },
      handlers: {
        close: () => this._overlay.close(),
        backdrop: (_item, event) => this._overlay.backdrop(event),
        wear: (cell) => this._wear(cell),
        remove: (cell) => this._remove(cell),
      },
    });
  }

  open() {
    this._overlay.open(this._view);
    this._draw();
    return this;
  }

  _draw() {
    const items = GalleryArtifacts.collect(this._data());
    const groups = [];
    for (const item of items) {
      let group = groups.find((entry) => entry.name === item.group);
      if (!group) { group = { key: item.group, name: item.group, cells: [] }; groups.push(group); }
      group.cells.push(GalleryView._cell(item));
    }
    this._view.set({ countText: items.length + ' image' + (items.length === 1 ? '' : 's'), groups }).flush();
  }

  async _wear(cell) {
    const data = this._data();
    if (!GalleryArtifacts.wear(data, cell.item)) return;
    await StoryStore.save(this._ctx, data, 'head');
    this._draw();
  }

  async _remove(cell) {
    const data = this._data();
    GalleryArtifacts.remove(data, cell.item);
    await StoryStore.save(this._ctx, data, 'head');
    this._draw();
    if (this._ctx.refresh) this._ctx.refresh();
  }

  _data() {
    return (this._ctx.meta && this._ctx.meta.data) || {};
  }

  static _cell(item) {
    return {
      key: item.id,
      item,
      src: CastFaces.dataUrl(item),
      title: item.title || item.label,
      caption: item.label + (item.current ? ' (current)' : ''),
      current: !!item.current,
      wearable: item.kind === 'outfit' && !item.current,
    };
  }
}
