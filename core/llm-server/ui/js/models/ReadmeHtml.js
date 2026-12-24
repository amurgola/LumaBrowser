import ReadmeBlocks from './ReadmeBlocks.js';
import ReadmeHtmlTable from './ReadmeHtmlTable.js';
import ReadmeInline from './ReadmeInline.js';
import ReadmeVault from './ReadmeVault.js';

export default class ReadmeHtml {
  static WRAPPERS = 'p|div|center|section|article|header|footer|main|nav|aside|figure|figcaption|address|dl|dt|dd';

  static WRAPPER_TAG = new RegExp(`<\\/?(?:${ReadmeHtml.WRAPPERS})\\b[^<>]*>`, 'gi');

  static INLINE_NOISE = /<\/?(?:span|font|small|big|sub|sup|u|ins|mark|abbr|cite|label|picture|source|video|audio|track|wbr)\b[^<>]*>/gi;

  static ONE_LINE_BLOCK = /^\s*[|>]/;

  static ROW_TAG = new RegExp(`<\\/?(?:${ReadmeHtml.WRAPPERS}|ul|ol|li|h[1-6]|hr|details|summary)\\b[^<>]*>`, 'gi');

  static STRAY = /<\/?(?:a|ul|ol|h[1-6]|details|summary|table|thead|tbody|tfoot|tr|td|th|caption|colgroup|col|img)\b[^<>]*>/gi;

  static MARKDOWN_IMAGE = /!\[((?:[^[\]\n]|\[[^[\]\n]*\])*)\]\((?:[^()\n]|\([^()\n]*\))*\)/g;

  static BREAK_ONLY_LINE = new RegExp(`^[ \\t]*(?:${ReadmeVault.BREAK}[ \\t]*)+$`, 'gm');

  static MAX_NESTING = 12;

  constructor(vault, inline, links) {
    this._vault = vault;
    this._inline = inline;
    this._links = links;
  }

  rewrite(source) {
    let text = ReadmeHtml._dropInvisible(source);
    text = this._imagesToAltText(text);
    text = ReadmeHtml._breaks(text);
    text = ReadmeHtml._wrappersToBlankLines(text);
    text = this._anchors(text);
    text = this._headings(text);
    text = this._lists(text);
    text = this._tables(text);
    text = this._details(text);
    return ReadmeHtml._strayTags(text);
  }

  static _pair(names) {
    return new RegExp(`<(${names})\\b([^<>]*)>((?:(?!<\\/?(?:${names})\\b)[\\s\\S])*)<\\/\\1\\s*>`, 'gi');
  }

  static _replaceNested(text, names, replacer) {
    const pattern = ReadmeHtml._pair(names);
    let out = text;
    for (let pass = 0; pass < ReadmeHtml.MAX_NESTING; pass++) {
      const next = out.replace(pattern, replacer);
      if (next === out) break;
      out = next;
    }
    return out;
  }

  static _dropInvisible(text) {
    return text
      .replace(ReadmeHtml._pair('style'), '')
      .replace(ReadmeHtml._pair('svg'), '')
      .replace(/<\/?[a-z][^<>]*>/gi, (tag) => tag.replace(/\n/g, ' '));
  }

  _imagesToAltText(text) {
    return text
      .replace(ReadmeHtml.MARKDOWN_IMAGE, (_m, alt) => this._altText(alt))
      .replace(/<img\b([^<>]*)>/gi, (_m, attrs) => {
        const alt = /\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs);
        return alt ? this._altText(alt[1] || alt[2] || '') : '';
      });
  }

  _altText(alt) {
    return alt.trim() ? this._vault.stash(ReadmeInline.escapeText(alt.trim()), alt) : '';
  }

  static _breaks(text) {
    return text.replace(/<br\s*\/?>/gi, ReadmeVault.BREAK).replace(ReadmeHtml.BREAK_ONLY_LINE, '');
  }

  static _wrappersToBlankLines(text) {
    return text
      .replace(/(\d)<sup>\s*([-+]?\w{1,4})\s*<\/sup>/gi, '$1^$2')
      .replace(ReadmeHtml.INLINE_NOISE, '')
      .split('\n').map(ReadmeHtml._unwrapLine).join('\n');
  }

  static _unwrapLine(line) {
    if (ReadmeHtml.ONE_LINE_BLOCK.test(line)) {
      return line.replace(/<li\b[^<>]*>/gi, `${ReadmeVault.BREAK}\u2022 `).replace(ReadmeHtml.ROW_TAG, ' ');
    }
    return line.replace(ReadmeHtml.WRAPPER_TAG, '\n\n').replace(/<hr\b[^<>]*>/gi, '\n\n---\n\n');
  }

  _anchors(text) {
    return text.replace(ReadmeHtml._pair('a'), (_m, _tag, attrs, inner) => {
      const label = this._inline.renderLabel(ReadmeInline.stripTags(inner));
      const href = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"']+))/i.exec(attrs);
      return href ? this._links.link(href[1] || href[2] || href[3] || '', label) : inner;
    });
  }

  _headings(text) {
    return text.replace(ReadmeHtml._pair('h[1-6]'), (_m, tag, _attrs, inner) => {
      const html = this._inline.render(inner);
      return html ? this._block(`<${tag.toLowerCase()} class="ms-h">${html}</${tag.toLowerCase()}>`) : '';
    });
  }

  _lists(text) {
    return ReadmeHtml._replaceNested(text, 'ul|ol', (_m, tag, _attrs, inner) => {
      const items = inner.split(/<li\b[^<>]*>/i).map((item) => this._blocks(item.replace(/<\/li\s*>/gi, ''))).filter(Boolean);
      const name = tag.toLowerCase();
      return items.length ? this._block(`<${name} class="ms-list">${items.map((item) => `<li>${item}</li>`).join('')}</${name}>`) : '';
    });
  }

  _tables(text) {
    return ReadmeHtml._replaceNested(text, 'table', (_m, _tag, _attrs, body) => {
      const html = ReadmeHtmlTable.render(body, this._inline);
      return html ? this._block(html) : ReadmeInline.stripTags(body);
    });
  }

  _details(text) {
    return ReadmeHtml._replaceNested(text, 'details', (_m, _tag, _attrs, body) => {
      const summary = ReadmeHtml._pair('summary').exec(body);
      const title = (summary && this._inline.render(summary[3])) || 'Details';
      const content = this._blocks(summary ? body.replace(summary[0], () => '') : body);
      return this._block(`<details class="ms-details"><summary>${title}</summary>${content}</details>`);
    });
  }

  static _strayTags(text) {
    return text
      .replace(/<li\b[^<>]*>/gi, '\n- ')
      .replace(/<\/li\s*>/gi, '\n')
      .replace(ReadmeHtml.STRAY, '');
  }

  _blocks(text) {
    return new ReadmeBlocks(this._inline).renderCompact(ReadmeHtml._strayTags(text));
  }

  _block(html) {
    return `\n\n${this._vault.stashBlock(html)}\n\n`;
  }
}
