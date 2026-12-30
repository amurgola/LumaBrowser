export default class HtmlPatcher {
  static _islands = new WeakMap();

  static island(el, adopt) {
    HtmlPatcher._islands.set(el, adopt);
  }

  static apply(el, html) {
    const template = el.ownerDocument.createElement('template');
    template.innerHTML = String(html == null ? '' : html);
    return HtmlPatcher._patchChildren(el, [...template.content.childNodes]);
  }

  static _patchChildren(el, fresh) {
    const have = [...el.childNodes];
    let kept = 0;
    while (kept < fresh.length && kept < have.length) {
      if (!HtmlPatcher._same(have[kept], fresh[kept])) {
        if (!HtmlPatcher._sameShell(have[kept], fresh[kept])) break;
        HtmlPatcher._patchChildren(have[kept], [...fresh[kept].childNodes]);
      }
      kept++;
    }
    const old = have.slice(kept);
    const next = HtmlPatcher._withIslands(old, fresh.slice(kept));
    for (const node of old) if (!next.includes(node)) node.remove();
    let cursor = el.childNodes[kept] || null;
    for (const node of next) {
      if (node === cursor) cursor = cursor.nextSibling;
      else el.insertBefore(node, cursor);
    }
    return kept;
  }

  static _withIslands(old, fresh) {
    const islands = old.filter((node) => HtmlPatcher._islands.has(node));
    return fresh.map((node) => {
      if (islands.length && HtmlPatcher._islands.get(islands[0])(node) === true) return islands.shift();
      return node;
    });
  }

  static _same(a, b) {
    const adopt = HtmlPatcher._islands.get(a);
    if (adopt) return adopt(b) === true;
    if (a.nodeType !== b.nodeType) return false;
    if (a.nodeType === 3) return a.nodeValue === b.nodeValue;
    if (a.nodeType === 1) return a.outerHTML === b.outerHTML;
    return false;
  }

  static _sameShell(a, b) {
    if (a.nodeType !== 1 || b.nodeType !== 1 || a.tagName !== b.tagName) return false;
    if (a.attributes.length !== b.attributes.length) return false;
    for (const { name, value } of a.attributes) if (b.getAttribute(name) !== value) return false;
    return true;
  }
}
