import HtmlEscaper from '../format/HtmlEscaper.js';
import ModelTree from './ModelTree.js';

export default class ModelTreeOptions {
  static FULL_NAMES = Object.freeze({ nameOf: (m) => ModelTree.label(m), flatUngrouped: true });

  static groups(items, { nameOf = ModelTreeOptions.optionName, bytesOf, flatUngrouped = false } = {}) {
    const list = items || [];
    if (flatUngrouped && !list.some((m) => m && m.grouping)) {
      return list.length ? [{ heading: null, items: list.map((item) => ({ item, name: nameOf(item) })) }] : [];
    }
    const tree = ModelTree.build(list, bytesOf ? { bytesOf } : {});
    return tree.flatMap((f) => f.lines.map((l) => ({
      heading: ModelTree.heading(f.family, l.line),
      items: l.items.map((item) => ({ item, name: nameOf(item) })),
    })));
  }

  static optionName(m) {
    return ModelTree.rowName(m) + (ModelTree.showsQuant(m) ? ` · ${ModelTree.groupingOf(m).quant}` : '');
  }

  static html(items, optionHtml, opts = {}) {
    const esc = HtmlEscaper.escape;
    return ModelTreeOptions.groups(items, opts).map((g) => {
      const options = g.items.map(({ item, name }) => optionHtml(item, name)).join('');
      return g.heading === null ? options : `<optgroup label="${esc(g.heading)}">${options}</optgroup>`;
    }).join('');
  }

  static append(select, items, option, opts = {}) {
    for (const g of ModelTreeOptions.groups(items, opts)) {
      const holder = g.heading === null ? select : select.ownerDocument.createElement('optgroup');
      if (holder !== select) holder.label = g.heading;
      for (const { item, name } of g.items) holder.appendChild(option(item, name));
      if (holder !== select) select.appendChild(holder);
    }
  }

  static quantChip(m) {
    const quant = ModelTree.groupingOf(m).quant;
    return quant ? `<span class="model-quant" title="Quantization">${HtmlEscaper.escape(quant)}</span>` : '';
  }

  static headHtml(pos) {
    if (!pos.firstOfLine) return '';
    const esc = HtmlEscaper.escape;
    return `<div class="model-group-family${pos.firstOfFamily ? ' is-family-start' : ''}">`
      + `<span class="model-group-name">${esc(pos.family)}</span>`
      + (pos.line ? `<span class="model-size-badge">${esc(pos.line)}</span>` : '')
      + `<span class="model-group-count">${pos.lineCount} ${pos.lineCount === 1 ? 'model' : 'models'}</span></div>`;
  }
}
