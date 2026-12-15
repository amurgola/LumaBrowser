import ChatIcons from '../ChatIcons.js';
import TurnData from './TurnData.js';
import TurnView from './TurnView.js';

export default class ArtifactChips {
  static MARKUP = '<div class="cm-artifacts" res="artifacts" res-use="artifact" res-use-by="kind" res-container '
    + 'res-display="artifacts.length" res-style="artifactsLayout"></div>';

  static CHIP = '<button class="cm-artifact" title="Show this artifact in the side panel" res-onclick="res.openArtifact">'
    + `<span class="cm-tc-ic">${ChatIcons.doc}</span>`
    + '<span class="cm-art-main"><b res-prop="caption"></b><span class="cm-tc-det" res-prop="detail"></span></span></button>';

  static THUMB = '<button class="cm-art-thumb" res-onclick="res.openArtifact" res-attr="{ title: item.title, \'aria-label\': item.aria }">'
    + '<div class="cm-art-thumb-frame"><div class="cm-art-thumb-skel" res-display="!item.src"></div>'
    + '<img class="cm-art-thumb-img" alt="" res-display="item.src" res-attr="{ src: item.src || null }"></div>'
    + '<div class="cm-art-thumb-cap"><span class="cm-art-thumb-title" res-prop="caption"></span>'
    + '<span class="cm-art-thumb-hint" res-display="item.hint" res-prop="hint"></span></div></button>';

  static MARKED = '<div class="cm-art-thumb-box"><div res-include="artifactThumb"></div>'
    + '<button class="cm-art-mark" type="button" title="Mark an area to edit" res-onclick="res.markArtifact" '
    + `res-attr="{ 'aria-label': item.markLabel }">${ChatIcons.brush}</button></div>`;

  static VIDEO = '<button class="cm-art-thumb" res-onclick="res.openArtifact" res-attr="{ title: item.title, \'aria-label\': item.aria }">'
    + '<div class="cm-art-thumb-frame"><div class="cm-art-thumb-skel" res-display="!item.src"></div>'
    + '<video class="cm-art-thumb-img" muted loop autoplay playsinline res-display="item.src && !item.still" '
    + 'res-attr="{ src: item.still ? null : (item.src || null) }"></video>'
    + '<img class="cm-art-thumb-img" alt="" res-display="item.src && item.still" res-attr="{ src: item.still ? item.src : null }"></div>'
    + '<div class="cm-art-thumb-cap"><span class="cm-art-thumb-title" res-prop="caption"></span>'
    + '<span class="cm-art-thumb-hint" res-prop="hint"></span></div></button>';

  static AUDIO = '<div class="cm-art-thumb cm-art-audio" res-attr="{ title: item.title }">'
    + '<button class="cm-art-thumb-cap" style="display:block;width:100%;text-align:left" res-onclick="res.openArtifact">'
    + '<span class="cm-art-thumb-title" res-prop="caption"></span><span class="cm-art-thumb-hint">click to open panel</span></button>'
    + '<audio controls style="width:100%;min-width:260px" res-display="item.src" res-attr="{ src: item.src || null }"></audio></div>';

  static LIVE = '<div class="cm-live-slot" style="display:contents" res-attr="{ \'data-live-id\': item.artifactId }"></div>';

  static TEMPLATES = {
    artifact: ArtifactChips.CHIP,
    artifactThumb: ArtifactChips.THUMB,
    'artifact:image': ArtifactChips.MARKED,
    'artifact:plainImage': ArtifactChips.THUMB,
    'artifact:video': ArtifactChips.VIDEO,
    'artifact:audio': ArtifactChips.AUDIO,
    'artifact:live': ArtifactChips.LIVE,
  };

  constructor(ctx) {
    this._ctx = ctx;
    this._asked = new WeakMap();
  }

  model(m, turn) {
    const seen = new Set();
    const entries = [];
    let media = 0;
    for (const af of TurnData.artifacts(m)) {
      if (!af || seen.has(af.id)) continue;
      seen.add(af.id);
      if (ArtifactChips.isVisual(af)) media++;
      entries.push(this._entry(af, turn));
    }
    const layout = ArtifactChips.layoutFor(media);
    return { artifacts: entries, artifactsLayout: layout ? 'cm-artifacts--' + layout : '' };
  }

  userImages(m, turn) {
    if (m && Array.isArray(m.images) && m.images.length) {
      const arts = TurnData.imageArtifacts(m);
      return m.images.map((im, index) => {
        const paired = arts.length === m.images.length ? arts[index] : null;
        return ArtifactChips._liveImage(im, index, paired);
      });
    }
    return TurnData.imageArtifacts(m).map((af) => this._entry(af, turn));
  }

  handlers(m) {
    const artifactOf = (entry) => (entry && entry.artifactId ? TurnData.artifacts(m).find((af) => af && af.id === entry.artifactId) : null);
    return {
      openArtifact: (entry) => { const af = artifactOf(entry); if (af) this._ctx.panel.open(af); },
      markArtifact: (entry) => { if (entry.markId) this._ctx.regions.markArtifact({ id: entry.markId, title: entry.markTitle }); },
    };
  }

  place(turn, m) {
    for (const slot of turn.element.querySelectorAll('.cm-live-slot')) {
      const af = TurnData.artifacts(m).find((a) => a && a.id === slot.getAttribute('data-live-id'));
      if (!af) continue;
      const node = this._ctx.liveArtifacts.element(af);
      if (node.parentElement !== slot) slot.appendChild(node);
    }
  }

  sync(asst, m) {
    const turn = TurnView.of(asst && asst.closest('.cm-turn'));
    if (turn) turn.refresh();
  }

  static isVisual(af) {
    return !!af && (af.type === 'image' || af.type === 'video');
  }

  static layoutFor(count) {
    if (count === 1) return 'hero';
    if (count > 1) return 'grid';
    return '';
  }

  _entry(af, turn) {
    const type = af.type || '';
    const base = { key: af.id, artifactId: af.id, title: af.title || '' };
    if (type === 'live') return { ...base, kind: 'live' };
    if (type === 'image' || type === 'video') return { ...base, ...this._media(af, type, turn) };
    if (type === 'audio') {
      return { ...base, kind: 'audio', title: af.title || 'Audio', caption: '♪ ' + (af.title || 'Audio'), src: this._source(af, turn).src };
    }
    return { ...base, kind: 'chip', caption: af.title || 'Artifact', detail: (af.type || 'html') + ' · open in tab' };
  }

  _media(af, type, turn) {
    const fallback = type === 'video' ? 'Video' : 'Image';
    const { src, mime } = this._source(af, turn);
    return {
      kind: type,
      title: (af.title || fallback) + '. Click to open the viewer',
      aria: 'Open ' + type + ': ' + (af.title || type),
      caption: af.title || fallback,
      hint: 'click to open the viewer',
      src,
      still: type === 'video' && !!mime && /^image\//i.test(mime),
      markId: af.id,
      markLabel: 'Mark an area of ' + (af.title || 'this image') + ' to edit',
      markTitle: af.title,
    };
  }

  static _liveImage(im, index, paired) {
    const name = im.name || 'Image';
    return {
      key: 'attached' + index,
      kind: paired ? 'image' : 'plainImage',
      artifactId: '',
      markId: paired ? paired.id : '',
      title: name,
      aria: 'Attached image: ' + (im.name || 'image'),
      caption: name,
      hint: '',
      src: im.dataUrl || '',
      still: false,
      markLabel: 'Mark an area of ' + ((paired && paired.title) || 'this image') + ' to edit',
      markTitle: paired ? paired.title : '',
    };
  }

  _source(af, turn) {
    const cache = this._ctx.mediaCache;
    const cached = cache.peek(af.id);
    if (cached) return { src: cached.url || cached.dataUrl || '', mime: cached.mime || '' };
    const asked = this._asked.get(turn) || new Set();
    this._asked.set(turn, asked);
    if (!asked.has(af.id)) {
      asked.add(af.id);
      cache.load(af.id).then((entry) => { if (entry && turn.element.isConnected && turn.onMediaLoaded) turn.onMediaLoaded(); });
    }
    return { src: '', mime: '' };
  }
}
