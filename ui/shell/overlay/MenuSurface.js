export default class MenuSurface {
  static build(items) {
    const actions = [];
    const rows = items.map((item, position) => {
      if (item.sep) return { kind: 'sep', key: `sep-${position}` };
      if (item.heading) return { kind: 'heading', key: `heading-${position}`, label: String(item.heading) };
      actions.push(item.action);
      return MenuSurface.row(item, actions.length - 1, position);
    });
    return { surface: { kind: 'menu', key: 'menu', rows }, actions };
  }

  static row(item, index, position) {
    const icon = item.icon || {};
    return {
      kind: item.sub ? 'twoLine' : 'item',
      key: `item-${position}-${item.action}`,
      action: item.action,
      index,
      label: String(item.label == null ? '' : item.label),
      sub: item.sub ? String(item.sub) : '',
      hint: item.hint ? String(item.hint) : '',
      checkLabel: item.check ? String(item.checkLabel || 'On') : '',
      cls: [item.danger ? 'bd-danger' : '', item.check ? 'is-checked' : '', item.sub ? 'bd-two-line' : ''].filter(Boolean).join(' '),
      title: item.title ? String(item.title) : '',
      disabled: item.disabled === true,
      active: false,
      iconSrc: icon.iconSrc || '',
      letter: icon.letter || '',
      svg: icon.svg || '',
    };
  }
}
