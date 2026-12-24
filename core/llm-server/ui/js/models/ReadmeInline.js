import HtmlEscaper from '../format/HtmlEscaper.js';
import ReadmeVault from './ReadmeVault.js';

export default class ReadmeInline {
  static MARKDOWN_LINK = /\[((?:[^[\]]|\[[^[\]]*\])*)\]\(\s*<?((?:[^\s()<>]|\([^\s()]*\))*)>?(?:\s+(?:"[^"]*"|'[^']*'))?\s*\)/g;

  static BARE_URL = new RegExp('<(https?:\\/\\/[^\\s<>\\0]+)>|\\bhttps?:\\/\\/[^\\s<>"`|\\0]+', 'gi');

  static EMPHASIS_TAGS = { b: 'strong', strong: 'strong', i: 'em', em: 'em', s: 'del', del: 'del', strike: 'del' };

  static EMPHASIS_PAIR = /<(b|strong|i|em|s|del|strike)(?:\s[^<>]*)?>((?:(?!<\/?(?:b|strong|i|em|s|del|strike)\b)[\s\S])*)<\/\1\s*>/gi;

  static STRAY_EMPHASIS = /<\/?(?:b|strong|i|em|s|del|strike|code|kbd|tt|samp)(?:\s[^<>]*)?\/?>/gi;

  static MAX_NESTED_EMPHASIS = 6;

  constructor(vault, links) {
    this._vault = vault;
    this._links = links;
  }

  static stripTags(value) {
    return String(value == null ? '' : value).replace(/<\/?[a-z!][^<>]*>/gi, '');
  }

  static escapeText(value) {
    return HtmlEscaper.escapeKeepingApostrophes(value).replace(/&amp;(#\d{1,7}|#x[\da-f]{1,6}|[a-z][a-z\d]{1,30});/gi, '&$1;');
  }

  render(raw) {
    let text = String(raw == null ? '' : raw);
    text = this._vaultMarkdownLinks(text);
    text = this._vaultBareUrls(text);
    return this.renderLabel(text);
  }

  renderLabel(raw) {
    let text = ReadmeInline._withoutEdgeBreaks(raw.replace(/[ \t\n]+/g, ' '));
    text = this._vaultEmphasisTags(text);
    text = ReadmeInline.escapeText(text);
    return ReadmeInline._emphasis(text);
  }

  static _withoutEdgeBreaks(source) {
    let text = source.trim();
    while (text.startsWith(ReadmeVault.BREAK)) text = text.slice(ReadmeVault.BREAK.length).trimStart();
    while (text.endsWith(ReadmeVault.BREAK)) text = text.slice(0, -ReadmeVault.BREAK.length).trimEnd();
    return text;
  }

  _vaultMarkdownLinks(text) {
    return text.replace(ReadmeInline.MARKDOWN_LINK, (_m, label, target) => this._links.link(target, this.renderLabel(label)));
  }

  _vaultBareUrls(text) {
    return text.replace(ReadmeInline.BARE_URL, (match, bracketed) => {
      const url = bracketed || ReadmeInline._withoutTrailingPunctuation(match);
      return this._links.link(url, ReadmeInline.escapeText(url)) + (bracketed ? '' : match.slice(url.length));
    });
  }

  static _withoutTrailingPunctuation(url) {
    let end = url.length;
    while (end > 0 && (/[.,;:!?*_~'\]]/.test(url[end - 1]) || (url[end - 1] === ')' && !url.includes('(')))) end--;
    return url.slice(0, end);
  }

  _vaultEmphasisTags(text) {
    let out = text;
    for (let pass = 0; pass < ReadmeInline.MAX_NESTED_EMPHASIS; pass++) {
      const next = out.replace(ReadmeInline.EMPHASIS_PAIR, (_m, tag, inner) => this._emphasized(ReadmeInline.EMPHASIS_TAGS[tag.toLowerCase()], inner));
      if (next === out) break;
      out = next;
    }
    return out.replace(ReadmeInline.STRAY_EMPHASIS, '');
  }

  _emphasized(tag, inner) {
    return this._vault.stash(`<${tag}>`) + inner + this._vault.stash(`</${tag}>`);
  }

  static _emphasis(escaped) {
    return escaped
      .replace(/\*\*\*(?=[^\s*])([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>')
      .replace(/\*\*(?=[^\s*])((?:[^*]|\*(?!\*))+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*])\*(?=[^\s*])([^*]*[^\s*])\*(?!\*)/g, '$1<em>$2</em>')
      .replace(/(^|[^\p{L}\p{N}_])__(?=[^\s_])((?:[^_]|_(?!_)){1,1000}?)__(?![\p{L}\p{N}_])/gu, '$1<strong>$2</strong>')
      .replace(/(^|[^\p{L}\p{N}_])_(?=[^\s_])((?:[^_]|_(?=[\p{L}\p{N}])){1,1000}?)_(?![\p{L}\p{N}_])/gu, '$1<em>$2</em>')
      .replace(/~~(?=[^\s~])([^~]+)~~/g, '<del>$1</del>');
  }
}
