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

  static entries(items, optionOf, opts = {}) {
    return ModelTreeOptions.groups(items, opts).flatMap((g) => {
      const options = g.items.map(({ item, name }) => optionOf(item, name));
      return g.heading === null ? options : [{ label: g.heading, options }];
    });
  }

  static quantTags(m) {
    const quant = ModelTree.groupingOf(m).quant;
    return quant ? [{ key: 'quant', kind: 'quant', label: quant }] : [];
  }

  static heads(pos) {
    if (!pos || !pos.firstOfLine) return [];
    return [{
      key: 'family',
      kind: 'family',
      family: pos.family,
      line: pos.line || '',
      familyStart: !!pos.firstOfFamily,
      countText: `${pos.lineCount} ${pos.lineCount === 1 ? 'model' : 'models'}`,
    }];
  }
}
