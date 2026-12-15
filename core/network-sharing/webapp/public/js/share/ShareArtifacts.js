export default class ShareArtifacts {
  static IMAGE = '<img class="sv-img" res-attr="{ src: src, alt: alt, loading: loading }">';
  static VIDEO = '<video class="sv-img" controls loop muted playsinline res-attr="{ src: src, preload: preload }"></video>';

  static CHIP_PARTS = '<span res-prop="title"></span><span class="sv-chip-type" res-prop="typeLabel"></span>';
  static LINK_CHIP = '<a class="sv-chip" target="_blank" rel="noopener" res-attr="{ href: href }">' + ShareArtifacts.CHIP_PARTS + '</a>';
  static LABEL_CHIP = '<span class="sv-chip">' + ShareArtifacts.CHIP_PARTS + '</span>';

  static TEMPLATES = {
    svMedia: ShareArtifacts.IMAGE,
    'svMedia:video': ShareArtifacts.VIDEO,
    svChip: ShareArtifacts.LINK_CHIP,
    'svChip:label': ShareArtifacts.LABEL_CHIP,
  };

  constructor({ base, exportMode }) {
    this._base = base;
    this._exportMode = exportMode;
  }

  media(artifacts) {
    return artifacts.filter((a) => a.type === 'image' || a.type === 'video').map((a, index) => ({
      key: 'm' + index,
      type: a.type,
      src: this._rawUrl(a),
      alt: a.title || 'Image',
      loading: this._exportMode ? 'eager' : 'lazy',
      preload: this._exportMode ? 'metadata' : null,
    }));
  }

  chips(artifacts) {
    return artifacts.filter((a) => a.type !== 'image' && a.type !== 'video').map((a, index) => ({
      key: 'c' + index,
      tag: this._exportMode ? 'label' : 'link',
      href: this._exportMode ? null : this.url(a.id),
      title: a.title || 'Artifact',
      typeLabel: a.type === 'live' ? 'interactive' : (a.type || 'html'),
    }));
  }

  url(id) {
    return this._base + '/artifact/' + encodeURIComponent(id);
  }

  _rawUrl(a) {
    return a.rawUrl || (this.url(a.id) + '/raw');
  }
}
