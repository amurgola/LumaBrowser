import HtmlEscaper from '../format/HtmlEscaper.js';

export default class ReadmeLinks {
  static HUB = 'https://huggingface.co';

  static REPO_ID = /^[\w.-]+\/[\w.-]+$/;

  constructor(vault, repoId) {
    this._vault = vault;
    this._repoId = ReadmeLinks.REPO_ID.test(repoId || '') ? repoId : null;
  }

  link(target, labelHtml) {
    if (!labelHtml.trim()) return '';
    const url = this._resolve(target);
    if (!url) return labelHtml;
    return this._vault.stash(
      `<span class="ms-link" data-href="${HtmlEscaper.escapeKeepingApostrophes(url)}">${labelHtml}</span>`, target);
  }

  _resolve(target) {
    const url = this._vault.toPlain(target).replace(/&amp;/g, '&').trim();
    if (/^https?:\/\/[^\s/]/i.test(url)) return /\s/.test(url) ? null : url;
    if (!this._repoId || !ReadmeLinks._isRelativePath(url)) return null;
    return this._resolveRelative(url);
  }

  static _isRelativePath(url) {
    return url !== '' && !/^(?:[#?]|\/\/|[a-z][a-z0-9+.-]*:)/i.test(url) && !url.includes('\\');
  }

  _resolveRelative(url) {
    const [, path, suffix] = /^([^?#]*)([\s\S]*)$/.exec(url);
    const segments = ReadmeLinks._normalize(path);
    if (!segments || !segments.length) return null;
    const base = path.startsWith('/') ? ReadmeLinks.HUB : `${ReadmeLinks.HUB}/${this._repoId}/blob/main`;
    return `${base}/${ReadmeLinks._encode(segments.join('/') + suffix)}`;
  }

  static _normalize(path) {
    const segments = [];
    for (const segment of path.split('/')) {
      const name = segment.replace(/%2e/gi, '.');
      if (name === '' || name === '.') continue;
      if (name !== '..') { segments.push(segment); continue; }
      if (!segments.length) return null;
      segments.pop();
    }
    return segments;
  }

  static _encode(path) {
    return encodeURI(path.replace(/[\ud800-\udfff]/gu, '')).replace(/%25/g, '%');
  }
}
