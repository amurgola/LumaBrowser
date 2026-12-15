import ChatIcons from '../../ChatIcons.js';
import HtmlEscaper from '../../../format/HtmlEscaper.js';
import ResonantView from '../../../resonant/ResonantView.js';
import MediaDetails from './MediaDetails.js';
import MediaGallery from './MediaGallery.js';
import MediaViewport from './MediaViewport.js';
import VideoControls from './VideoControls.js';

export default class MediaViewer {
  static DETAILS_KEY = 'luma.chat.viewerDetails';
  static BACKDROP_KEY = 'luma.chat.viewerBackdrop';
  static WHEEL_PIXELS = 420;
  static CLICK_SLOP = 4;
  static FLASH_MS = 1200;

  static HOST = '<div class="cm-mv" tabindex="-1" res-style="(mvVideo ? \'is-video\' : \'\') + (mvSingle ? \' is-single\' : \'\')"></div>';

  static MARKUP = '<div class="cm-mv-view" res-attr="{ \'data-bg\': mvBackdrop }" '
    + 'res-style="(mvZoomed ? \'is-zoomed\' : \'\') + (mvPanning ? \' is-panning\' : \'\')" res-onwheel="res.wheel" '
    + 'res-ondblclick="res.flipZoom" res-onpointerdown="res.press" res-onpointermove="res.drag" res-onpointerup="res.release" '
    + 'res-onpointercancel="res.cancelDrag">'
    +   '<div class="cm-mv-stage"></div>'
    +   '<div class="cm-mv-msg" res="mvMessage" res-attr="{ hidden: !mvMessage }"></div>'
    +   '<button type="button" class="cm-mv-nav cm-mv-prev" title="Previous (Left)" aria-label="Previous" res-onclick="res.prev">' + ChatIcons.chevronLeft + '</button>'
    +   '<button type="button" class="cm-mv-nav cm-mv-next" title="Next (Right)" aria-label="Next" res-onclick="res.next">' + ChatIcons.chevronRight + '</button>'
    + '</div>'
    + '<div class="cm-mv-bar">'
    +   '<span class="cm-mv-pos" aria-live="polite" res="mvPosition"></span>'
    +   '<span class="cm-mv-zoom">'
    +     '<button type="button" class="cm-mv-btn cm-mv-out" title="Zoom out (-)" aria-label="Zoom out" res-onclick="res.zoomOut">' + ChatIcons.minus + '</button>'
    +     '<button type="button" class="cm-mv-pct" title="Fit to panel (0)" res="mvPercent" res-onclick="res.fit"></button>'
    +     '<button type="button" class="cm-mv-btn cm-mv-in" title="Zoom in (+)" aria-label="Zoom in" res-onclick="res.zoomIn">' + ChatIcons.plus + '</button>'
    +     '<button type="button" class="cm-mv-txt cm-mv-fit" title="Fit to panel (0)" res-style="mvFit ? \'is-on\' : \'\'" res-onclick="res.fit">Fit</button>'
    +     '<button type="button" class="cm-mv-txt cm-mv-one" title="Actual pixels (1)" res-onclick="res.oneToOne">1:1</button>'
    +   '</span>'
    +   VideoControls.HOST
    +   '<span class="cm-mv-spacer"></span>'
    +   '<button type="button" class="cm-mv-btn cm-mv-bg" title="Light or dark backdrop (B)" aria-label="Toggle backdrop" res-onclick="res.backdrop">' + ChatIcons.contrast + '</button>'
    +   '<button type="button" class="cm-mv-btn cm-mv-info" title="Details (I)" aria-label="Details" res-style="mvDetailsOn ? \'is-on\' : \'\'" '
    +     'res-onclick="res.details">' + ChatIcons.info + '</button>'
    + '</div>'
    + '<div class="cm-mv-details" res-attr="{ hidden: !mvDetailsOn }">'
    +   '<div class="cm-mv-prompt" res="mvPromptText" res-style="(mvPromptEmpty ? \'is-empty\' : \'\') + (mvPromptOpen ? \' is-open\' : \'\')" '
    +     'res-attr="{ title: mvPromptEmpty ? null : \'Click to expand\' }" res-onclick="res.expandPrompt"></div>'
    +   '<div class="cm-mv-meta" res="mvMeta" res-use="mvMetaItem" res-container res-display="mvHasMeta"></div>'
    +   '<div class="cm-mv-acts" res="mvActions" res-use="mvAction" res-container></div>'
    + '</div>'
    + '<div class="cm-mv-strip" role="listbox" aria-label="Images and videos in this chat" res="mvThumbs" res-use="mvThumb" res-container '
    +   'res-attr="{ hidden: !mvStripShown }"></div>';

  static TEMPLATES = {
    mvMetaItem: '<span res-prop=""></span>',
    mvAction: '<button type="button" res-style="\'cm-mv-act \' + item.cls" res-prop="content" res-html '
      + 'res-attr="{ title: item.title, disabled: item.disabled === true }" res-onclick="res.act"></button>',
    mvThumb: '<button type="button" class="cm-mv-thumb" role="option" '
      + 'res-style="(item.isVideo ? \'is-video\' : \'\') + (item.current ? \' is-current\' : \'\')" '
      + 'res-attr="{ title: item.title, \'aria-label\': item.label, \'aria-selected\': item.current ? \'true\' : \'false\' }" res-onclick="res.pick">'
      + '<img alt="" res-display="item.imageSrc" res-attr="{ src: item.imageSrc || null }">'
      + '<video muted preload="metadata" res-display="item.videoSrc" res-attr="{ src: item.videoSrc || null }"></video></button>',
  };

  static ACTIONS = [
    { id: 'copyPrompt', cls: 'cm-mv-copyp', icon: ChatIcons.copy, label: 'Copy prompt', title: 'Copy the prompt', when: (d) => !!d.prompt },
    { id: 'copyImage', cls: 'cm-mv-copyi', icon: ChatIcons.image, label: 'Copy image', title: 'Copy the image to the clipboard', when: (d) => d.isImage },
    { id: 'download', cls: 'cm-mv-dl', icon: ChatIcons.download, label: 'Download', title: 'Download', when: () => true },
    { id: 'mark', cls: 'cm-mv-mark', icon: ChatIcons.brush, label: 'Mark area', title: 'Mark an area to edit', when: (d) => d.isImage && d.canMark },
    { id: 'reference', cls: 'cm-mv-ref', icon: ChatIcons.paperclip, label: 'Use as reference', title: 'Attach this image to your next message', when: (d) => d.isImage },
    { id: 'again', cls: 'cm-mv-again', icon: ChatIcons.retry, label: 'Make another', title: 'Ask for another take in the composer', when: () => true },
  ];

  constructor(ctx, hooks = {}) {
    this._ctx = ctx;
    this._hooks = hooks;
    this._items = [];
    this._index = 0;
    this._token = 0;
    this._entry = null;
    this._host = null;
    this._view = null;
    this._viewport = null;
    this._video = new VideoControls();
    this._drag = null;
    this._details = { item: null, prompt: '' };
  }

  mount(slot) {
    slot.insertAdjacentHTML('beforeend', MediaViewer.HOST);
    this._host = slot.lastElementChild;
    this._view = new ResonantView({
      markup: MediaViewer.MARKUP,
      templates: MediaViewer.TEMPLATES,
      state: MediaViewer._initialState(),
      handlers: this._handlers(),
    }).mount(this._host).flush();
    this._video.mount(this._host.querySelector('.cm-vc'));
    if (typeof ResizeObserver === 'function') new ResizeObserver(() => this.relayout()).observe(this._stageView());
    return this;
  }

  current() {
    return this._items[this._index] || null;
  }

  open(artifact) {
    const { items, index } = MediaGallery.around(this._ctx.state, artifact);
    this._items = items;
    this._view.set({ mvStripShown: items.length > 1, mvThumbs: items.length > 1 ? items.map((item, i) => this._thumbRow(item, i)) : [] });
    if (items.length > 1) items.forEach((item, i) => this._loadThumb(item, i));
    return this.show(index);
  }

  async show(index) {
    if (!this._items.length) return;
    const n = this._items.length;
    this._index = ((index % n) + n) % n;
    const item = this._items[this._index];
    const token = ++this._token;
    this._entry = null;
    this._showPosition();
    this._showDetails(item);
    this._markStrip();
    if (!this._ctx.mediaCache.peek(item.artifact.id)) this._message('Loading ' + (item.artifact.type === 'video' ? 'video' : 'image') + '…');
    if (this._hooks.onShow) this._hooks.onShow(item, null);
    const entry = await this._ctx.mediaCache.load(item.artifact.id);
    if (token !== this._token) return;
    if (!entry) { this._message(item.artifact.type === 'video' ? 'Failed to load video.' : 'Failed to load image.'); return; }
    this._entry = entry;
    this._mount(item, entry);
    if (this._hooks.onShow) this._hooks.onShow(item, entry);
    this._preloadNeighbours();
  }

  next() { if (this._items.length > 1) this.show(this._index + 1); }

  prev() { if (this._items.length > 1) this.show(this._index - 1); }

  reset() {
    this._token++;
    this._entry = null;
    this._video.attach(null);
    if (!this._view) return;
    this._clearStage();
  }

  focus() {
    if (this._host) { try { this._host.focus({ preventScroll: true }); } catch (_) {} }
  }

  relayout() {
    if (this._viewport) this._viewport.layout();
    this._showZoom();
  }

  onKey(e) {
    if (!this._host || !this._host.isConnected || MediaViewer._typing(e.target)) return false;
    if (e.ctrlKey || e.metaKey || e.altKey) return false;
    const k = e.key;
    const actions = {
      ArrowLeft: () => this.prev(), ArrowRight: () => this.next(),
      '+': () => this._zoomStep(1), '=': () => this._zoomStep(1), '-': () => this._zoomStep(-1), _: () => this._zoomStep(-1),
      0: () => this._fit(), 1: () => this._oneToOne(),
      i: () => this.toggleDetails(), I: () => this.toggleDetails(),
      b: () => this._toggleBackdrop(), B: () => this._toggleBackdrop(),
      ' ': () => this._video.togglePlay(), ',': () => this._video.stepFrame(-1), '.': () => this._video.stepFrame(1),
    };
    const run = actions[k];
    if (!run) return false;
    if ((k === ' ' || k === ',' || k === '.') && !this._isVideo()) return false;
    e.preventDefault();
    run();
    return true;
  }

  toggleDetails() {
    const on = !this._view.state.mvDetailsOn;
    this._view.set({ mvDetailsOn: on }).flush();
    MediaViewer._store(MediaViewer.DETAILS_KEY, on ? '1' : '0');
    requestAnimationFrame(() => this.relayout());
  }

  static _initialState() {
    return {
      mvVideo: false, mvSingle: true, mvBackdrop: MediaViewer._load(MediaViewer.BACKDROP_KEY) === 'light' ? 'light' : 'dark',
      mvZoomed: false, mvPanning: false, mvMessage: '', mvPosition: '', mvPercent: '100%', mvFit: false,
      mvDetailsOn: MediaViewer._load(MediaViewer.DETAILS_KEY) === '1',
      mvPromptText: '', mvPromptEmpty: false, mvPromptOpen: false, mvHasMeta: false, mvMeta: [], mvActions: [],
      mvStripShown: false, mvThumbs: [],
    };
  }

  _handlers() {
    return {
      prev: () => this.prev(),
      next: () => this.next(),
      zoomOut: () => this._zoomStep(-1),
      zoomIn: () => this._zoomStep(1),
      fit: () => this._fit(),
      oneToOne: () => this._oneToOne(),
      backdrop: () => this._toggleBackdrop(),
      details: () => this.toggleDetails(),
      expandPrompt: () => { if (!this._view.state.mvPromptEmpty) this._view.set({ mvPromptOpen: !this._view.state.mvPromptOpen }); },
      act: (action) => this._runAction(action),
      pick: (thumb) => this.show(thumb.index),
      wheel: (item, e) => this._onWheel(e),
      flipZoom: (item, e) => this._onDoubleClick(e),
      press: (item, e) => this._onDown(e),
      drag: (item, e) => this._onMove(e),
      release: (item, e) => this._onUp(e),
      cancelDrag: () => { this._drag = null; this._view.set({ mvPanning: false }); },
    };
  }

  _stageView() {
    return this._host.querySelector('.cm-mv-view');
  }

  _stage() {
    return this._host.querySelector('.cm-mv-stage');
  }

  _onWheel(e) {
    if (!this._viewport) return;
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 32 : (e.deltaMode === 2 ? 400 : 1);
    const factor = Math.exp((-e.deltaY * unit) / MediaViewer.WHEEL_PIXELS);
    const p = MediaViewer._local(e, this._stageView());
    this._viewport.zoomAt(factor, p.x, p.y);
    this._showZoom();
  }

  _onDoubleClick(e) {
    if (!this._viewport || e.target.closest('.cm-mv-nav')) return;
    const p = MediaViewer._local(e, this._stageView());
    this._viewport.toggle(p.x, p.y);
    this._showZoom();
  }

  _onDown(e) {
    if (e.button !== 0 || !this._viewport || e.target.closest('.cm-mv-nav')) return;
    this._drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 };
    try { this._stageView().setPointerCapture(e.pointerId); } catch (_) {}
    if (!this._viewport.isFit()) this._view.set({ mvPanning: true });
  }

  _onMove(e) {
    const d = this._drag;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    d.x = e.clientX;
    d.y = e.clientY;
    d.moved += Math.abs(dx) + Math.abs(dy);
    this._viewport.panBy(dx, dy);
  }

  _onUp(e) {
    const d = this._drag;
    this._drag = null;
    this._view.set({ mvPanning: false });
    if (!d || d.id !== e.pointerId) return;
    if (d.moved < MediaViewer.CLICK_SLOP && this._isVideo() && e.target.closest('.cm-mv-stage')) this._video.togglePlay();
  }

  _mount(item, entry) {
    this._clearStage();
    const isVideo = item.artifact.type === 'video' && !/^image\//i.test(entry.mime || '');
    const media = isVideo ? document.createElement('video') : document.createElement('img');
    media.className = 'cm-mv-media';
    media.draggable = false;
    media.style.visibility = 'hidden';
    if (isVideo) {
      Object.assign(media, { muted: true, loop: true, autoplay: true, playsInline: true });
      media.addEventListener('loadedmetadata', () => this._sized(media, media.videoWidth, media.videoHeight), { once: true });
    } else {
      media.alt = item.artifact.title || '';
      media.addEventListener('load', () => this._sized(media, media.naturalWidth, media.naturalHeight), { once: true });
    }
    media.addEventListener('error', () => this._message(isVideo ? 'Failed to play video.' : 'Failed to load image.'), { once: true });
    media.src = entry.url || entry.dataUrl;
    this._stage().appendChild(media);
    this._video.attach(isVideo ? media : null, item.artifact.render && item.artifact.render.fps);
    this._view.set({ mvVideo: isVideo });
  }

  _clearStage() {
    const stage = this._stage();
    const media = stage.querySelector('video');
    if (media) { try { media.pause(); } catch (_) {} }
    stage.replaceChildren();
  }

  _sized(media, width, height) {
    if (!media.isConnected) return;
    if (!this._viewport) this._viewport = new MediaViewport({ viewport: this._stageView(), stage: this._stage(), width: width || 1, height: height || 1 });
    else this._viewport.setSize(width, height);
    media.style.visibility = '';
    this._message(null);
    this._showZoom();
    if (media.tagName === 'VIDEO') { const p = media.play(); if (p && p.catch) p.catch(() => {}); }
  }

  _zoomStep(dir) {
    if (!this._viewport) return;
    this._viewport.step(dir);
    this._showZoom();
  }

  _fit() {
    if (!this._viewport) return;
    this._viewport.fit();
    this._showZoom();
  }

  _oneToOne() {
    if (!this._viewport) return;
    this._viewport.oneToOne();
    this._showZoom();
  }

  _toggleBackdrop() {
    const next = this._view.state.mvBackdrop === 'light' ? 'dark' : 'light';
    this._view.set({ mvBackdrop: next });
    MediaViewer._store(MediaViewer.BACKDROP_KEY, next);
  }

  _showZoom() {
    if (!this._view) return;
    const vp = this._viewport;
    this._view.set({ mvPercent: vp && this._entry ? vp.percent() + '%' : '', mvZoomed: !!vp && !vp.isFit(), mvFit: !!vp && vp.isFit() });
  }

  _showPosition() {
    const n = this._items.length;
    this._view.set({ mvPosition: n > 1 ? (this._index + 1) + ' of ' + n : '', mvSingle: n <= 1 });
  }

  _message(text) {
    this._view.set({ mvMessage: text || '' });
    if (text) {
      this._clearStage();
      this._video.attach(null);
      this._showZoom();
    }
  }

  _thumbRow(item, index) {
    const af = item.artifact;
    const title = af.title || (af.type === 'video' ? 'Video' : 'Image');
    return {
      key: String(af.id), index, title, label: (index + 1) + ': ' + title, isVideo: af.type === 'video', current: false,
      imageSrc: '', videoSrc: '',
    };
  }

  _loadThumb(item, index) {
    const af = item.artifact;
    this._ctx.mediaCache.load(af.id).then((entry) => {
      const row = this._view.state.mvThumbs[index];
      if (!entry || !row || row.key !== String(af.id)) return;
      const isVideo = af.type === 'video' && !/^image\//i.test(entry.mime || '');
      const src = entry.url || entry.dataUrl;
      if (isVideo) row.videoSrc = src + '#t=0.1';
      else row.imageSrc = src;
    });
  }

  _markStrip() {
    this._view.state.mvThumbs.forEach((row) => { row.current = row.index === this._index; });
    this._view.flush();
    const current = this._host.querySelector('.cm-mv-thumb.is-current');
    if (current && typeof current.scrollIntoView === 'function') current.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  _preloadNeighbours() {
    const n = this._items.length;
    if (n <= 1) return;
    for (const d of [1, -1]) {
      const it = this._items[(((this._index + d) % n) + n) % n];
      if (it) this._ctx.mediaCache.load(it.artifact.id);
    }
  }

  _showDetails(item) {
    const details = MediaDetails.of(item);
    const isImage = item.artifact.type === 'image';
    this._details = { item, prompt: details.prompt };
    const facts = { prompt: details.prompt, isImage, canMark: !!this._ctx.regions };
    this._view.set({
      mvPromptText: details.prompt || 'No prompt recorded for this ' + (isImage ? 'image' : 'video') + '.',
      mvPromptEmpty: !details.prompt,
      mvPromptOpen: false,
      mvHasMeta: details.meta.length > 0,
      mvMeta: details.meta,
      mvActions: MediaViewer.ACTIONS.filter((action) => action.when(facts)).map((action) => MediaViewer._actionRow(action)),
    });
  }

  static _actionRow(action) {
    return {
      key: action.id, id: action.id, cls: action.cls, title: action.title, disabled: false,
      content: action.icon + HtmlEscaper.escape(action.label), restContent: action.icon + HtmlEscaper.escape(action.label),
    };
  }

  _runAction(action) {
    const { item, prompt } = this._details;
    const run = {
      copyPrompt: () => this._copyText(prompt, action),
      copyImage: () => this._copyImage(action),
      download: () => this._hooks.onDownload && this._hooks.onDownload(),
      mark: () => this._ctx.regions.markArtifact({ id: item.artifact.id, title: item.artifact.title }),
      reference: () => this._useAsReference(item),
      again: () => this._makeAnother(item, prompt),
    }[action.id];
    if (run) run();
  }

  async _copyText(text, action) {
    try { await navigator.clipboard.writeText(text); MediaViewer._flash(action, 'Copied'); } catch (_) { MediaViewer._flash(action, 'Copy failed'); }
  }

  async _copyImage(action) {
    const entry = this._entry;
    if (!entry) return;
    try {
      const blob = await MediaViewer._pngBlob(entry);
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      MediaViewer._flash(action, 'Copied');
    } catch (_) {
      MediaViewer._flash(action, 'Copy failed');
    }
  }

  async _useAsReference(item) {
    const entry = await this._ctx.mediaCache.load(item.artifact.id);
    if (!entry) return;
    const ext = (entry.mime || 'image/png').split('/')[1] || 'png';
    const name = String(item.artifact.title || 'image').replace(/[^\w.-]+/g, '_').slice(0, 60) + '.' + ext;
    this._ctx.attachments.add([{ name, size: Math.floor((entry.b64.length * 3) / 4), kind: 'image', mime: entry.mime || 'image/png', base64: entry.b64 }]);
    this._ctx.composer.focus();
  }

  _makeAnother(item, prompt) {
    const ta = this._ctx.root.querySelector('.cm-composer-bar .cm-composer textarea') || this._ctx.root.querySelector('.cm-composer textarea');
    if (!ta) return;
    const noun = item.artifact.type === 'video' ? 'video' : 'image';
    const title = item.artifact.title || noun;
    ta.value = prompt
      ? 'Make another ' + noun + ' like "' + title + '" with the same prompt and a new seed.'
      : 'Make another take on the ' + noun + ' "' + title + '".';
    ta.dispatchEvent(new Event('input', { bubbles: true }));
    ta.focus();
    ta.setSelectionRange(ta.value.length, ta.value.length);
  }

  _isVideo() {
    return !!(this._view && this._view.state.mvVideo);
  }

  static async _pngBlob(entry) {
    const src = entry.url || entry.dataUrl;
    if (/^image\/png$/i.test(entry.mime || '')) return (await fetch(src)).blob();
    const img = new Image();
    img.src = src;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    canvas.getContext('2d').drawImage(img, 0, 0);
    return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('encode'))), 'image/png'));
  }

  static _flash(action, text) {
    action.content = HtmlEscaper.escape(text);
    action.disabled = true;
    setTimeout(() => { action.content = action.restContent; action.disabled = false; }, MediaViewer.FLASH_MS);
  }

  static _local(e, el) {
    const r = el.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  static _typing(t) {
    if (!t || !t.closest) return false;
    return !!t.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"], .monaco-editor');
  }

  static _load(key) {
    try { return localStorage.getItem(key); } catch (_) { return null; }
  }

  static _store(key, value) {
    try { localStorage.setItem(key, value); } catch (_) {}
  }
}
