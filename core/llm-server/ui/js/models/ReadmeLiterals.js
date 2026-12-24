import HtmlEscaper from '../format/HtmlEscaper.js';
import ReadmeInline from './ReadmeInline.js';
import ReadmeVault from './ReadmeVault.js';

export default class ReadmeLiterals {
  static FENCE_OPEN = /^([ \t]*(?:>[ \t]*)*(?:(?:[-*+]|\d{1,9}[.)])[ \t]+)?)(`{3,}[^`]*|~{3,}.*)$/;

  static LITERAL = new RegExp([
    '<!--(?:(?!<!--)[\\s\\S])*?-->',
    '<pre\\b[^<>]*>((?:(?!<\\/?pre\\b)[\\s\\S])*)<\\/pre\\s*>',
    '<(code|kbd|tt|samp)\\b[^<>]*>((?:(?!<\\/?\\2\\b)[\\s\\S])*)<\\/\\2\\s*>',
    '\\\\([!-/:-@[-`{-~]|\\n)',
    '(?=(`+))\\5((?:(?!\\n[ \\t]*(?:\\n|[|#>*+-]|\\d+[.)]|\\0))[\\s\\S])*?[^`])\\5(?!`)',
    '`+',
  ].join('|'), 'gi');

  constructor(vault) {
    this._vault = vault;
  }

  vault(text) {
    return this._vaultInlineLiterals(this._vaultFences(text));
  }

  _vaultFences(text) {
    const lines = text.split('\n');
    const out = [];
    for (let i = 0; i < lines.length; i++) {
      const open = ReadmeLiterals.FENCE_OPEN.exec(lines[i]);
      if (!open) { out.push(lines[i]); continue; }
      const body = [];
      for (i++; i < lines.length && !ReadmeLiterals._closes(lines[i], open[2]); i++) {
        body.push(ReadmeLiterals._withoutPrefix(lines[i], open[1]));
      }
      out.push(open[1] + this._codeBlock(HtmlEscaper.escapeKeepingApostrophes(body.join('\n'))));
    }
    return out.join('\n');
  }

  static _closes(line, opener) {
    const marker = /^(`+|~+)/.exec(opener)[1];
    const candidate = line.replace(/^[ \t>]*/, '').trimEnd();
    return candidate.length >= marker.length && candidate === marker[0].repeat(candidate.length);
  }

  static _withoutPrefix(line, prefix) {
    const unquoted = prefix.includes('>') ? line.replace(/^[ \t]*(?:>[ \t]?)+/, '') : line;
    const indent = prefix.slice(prefix.lastIndexOf('>') + 1).length;
    const own = /^[ \t]*/.exec(unquoted)[0].length;
    return unquoted.slice(Math.min(indent, own));
  }

  _vaultInlineLiterals(text) {
    return text.replace(ReadmeLiterals.LITERAL, (match, pre, _tag, code, escaped, _ticks, span) => {
      if (match.startsWith('<!--')) return '';
      if (pre !== undefined) return `\n\n${this._codeBlock(ReadmeLiterals._htmlCode(pre).replace(/^\n|\n$/g, ''))}\n\n`;
      if (code !== undefined) return this._codeSpan(ReadmeLiterals._htmlCode(code), code);
      if (escaped === '\n') return ReadmeVault.BREAK + '\n';
      if (escaped !== undefined) return this._vault.stash(HtmlEscaper.escapeKeepingApostrophes(escaped), escaped);
      if (span !== undefined) return this._codeSpan(HtmlEscaper.escapeKeepingApostrophes(ReadmeLiterals._trimSpan(span)), match);
      return match;
    });
  }

  static _trimSpan(span) {
    const flat = span.replace(/\n/g, ' ');
    return /^ .*[^ ].* $/.test(flat) ? flat.slice(1, -1) : flat;
  }

  static _htmlCode(html) {
    return ReadmeInline.escapeText(ReadmeInline.stripTags(html));
  }

  _codeSpan(html, plain) {
    return html.trim() ? this._vault.stash(`<code>${html}</code>`, plain) : '';
  }

  _codeBlock(html) {
    return this._vault.stashBlock(`<pre class="ms-pre"><code>${html}</code></pre>`);
  }
}
