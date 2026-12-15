import HtmlEscaper from '../../../llm-server/ui/js/format/HtmlEscaper.js';

export default class PaletteTemplates {
  static KINDS = ['setting', 'page', 'conversation', 'artifact', 'image', 'tab', 'action', 'dig'];

  static EMPTY = 'Type to search settings, chats, artifacts, open tabs and commands.';
  static NO_MATCH = (query) => `Nothing matches "${query}".`;

  static ROW_EVENTS = 'res-style="isActive ? \'is-active\' : \'\'" res-attr="{ id: rowId, \'data-index\': index }" '
    + 'res-onclick="res.choose" res-onmousemove="res.hover"';

  static ROW = `<div class="pal-row" role="option" ${PaletteTemplates.ROW_EVENTS}>`
    + '<span class="pal-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><use res-attr="{ href: icon }"></use></svg></span>'
    + '<div class="pal-text"><div class="pal-title" res-prop="titleHtml" res-html></div>'
    + '<div class="pal-sub" res-prop="subtitleHtml" res-html res-display="subtitleHtml"></div></div>'
    + '<span class="pal-hint" res-prop="keys" res-use="paletteKey" res-display="right === \'hint\'"></span>'
    + '<span class="pal-value" title="Current value" res-prop="value" res-display="right === \'value\'"></span>'
    + '<span class="pal-tag" res-prop="tag" res-display="right === \'tag\'"></span></div>';

  static DIG_ROW = `<div class="pal-row pal-dig-row" role="option" data-dig="1" ${PaletteTemplates.ROW_EVENTS}>`
    + '<span class="pal-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#pal-icon-dig"></use></svg></span><div class="pal-text">'
    + '<div class="pal-title">Dig deeper: ask about <strong res-prop="query"></strong></div>'
    + '<div class="pal-sub">Searches your settings, chats and the LumaBrowser docs with your model</div></div>'
    + '<span class="pal-hint"><kbd>Tab</kbd></span></div>';

  static ANSWER_TEXT = '<span res-prop="text"></span>';
  static ANSWER_CITE = '<button class="pal-cite" res-onclick="res.cite" res-attr="{ title: label, \'aria-label\': label, \'data-tag\': tag }">'
    + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg></button>';

  static TEMPLATES = {
    paletteEntry: PaletteTemplates.ROW,
    'paletteEntry:label': '<div class="pal-group-label" res-prop="label"></div>',
    'paletteEntry:empty': '<div class="pal-empty" res-prop="text"></div>',
    'paletteEntry:dig': PaletteTemplates.DIG_ROW,
    paletteKey: '<kbd res-prop=""></kbd>',
    answerPart: PaletteTemplates.ANSWER_TEXT,
    'answerPart:cite': PaletteTemplates.ANSWER_CITE,
  };

  static marked(text, marks) {
    const source = String(text == null ? '' : text);
    const ranges = (Array.isArray(marks) ? marks : [])
      .filter((range) => Array.isArray(range) && range[0] >= 0 && range[1] > range[0] && range[1] <= source.length)
      .sort((a, b) => a[0] - b[0]);
    let out = '';
    let at = 0;
    for (const [start, end] of ranges) {
      if (start < at) continue;
      out += HtmlEscaper.escape(source.slice(at, start)) + '<mark>' + HtmlEscaper.escape(source.slice(start, end)) + '</mark>';
      at = end;
    }
    return out + HtmlEscaper.escape(source.slice(at));
  }

  static icon(item) {
    let name = item.kind;
    if (item.kind === 'setting' && (item.settingKind === 'page' || item.settingKind === 'section')) name = 'page';
    if (item.kind === 'settings' || item.kind === 'setup') name = 'page';
    if (item.kind === 'artifact' && item.data && (item.data.type === 'image' || item.data.type === 'video')) name = 'image';
    return `#pal-icon-${PaletteTemplates.KINDS.includes(name) ? name : 'page'}`;
  }

  static entries(groups, { query = '', canDig = false } = {}) {
    const entries = [];
    const keys = new Set();
    let index = 0;
    for (const group of groups || []) {
      entries.push({ type: 'label', key: PaletteTemplates._unique(keys, `label:${group.id || group.label}`), label: group.label });
      for (const item of group.items || []) {
        entries.push(PaletteTemplates.row(item, { index, rowId: `pal-row-${index}`, key: PaletteTemplates._unique(keys, `row:${item.kind}:${item.id || item.title}`) }));
        index += 1;
      }
    }
    if (!index) entries.push({ type: 'empty', key: 'empty', text: query ? PaletteTemplates.NO_MATCH(query) : PaletteTemplates.EMPTY });
    if (canDig) {
      entries.push({ type: 'label', key: 'label:dig', label: 'Not what you meant?' });
      entries.push({ type: 'dig', key: 'dig', result: { kind: 'dig' }, query, index, rowId: `pal-row-${index}`, isActive: false, source: false });
    }
    return entries;
  }

  static row(item, { index, rowId, key, source = false }) {
    const right = PaletteTemplates._right(item);
    return {
      type: 'row', key, result: item, index, rowId, source, isActive: false,
      icon: PaletteTemplates.icon(item),
      titleHtml: PaletteTemplates.marked(item.title, item.marks),
      subtitleHtml: item.subtitle ? PaletteTemplates.marked(item.subtitle, item.subtitleMarks) : '',
      right,
      keys: right === 'hint' ? String(item.hint).split('+') : [],
      value: item.value ? String(item.value) : '',
      tag: item.tag ? String(item.tag) : '',
    };
  }

  static _right(item) {
    if (item.hint) return 'hint';
    if (item.value) return 'value';
    return item.tag ? 'tag' : '';
  }

  static _unique(keys, key) {
    let unique = key;
    for (let n = 2; keys.has(unique); n += 1) unique = `${key}#${n}`;
    keys.add(unique);
    return unique;
  }
}
