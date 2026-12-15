const LOOKAHEAD = 40;

export default class RenderedCaret {
  static textBefore(element, x, y) {
    const doc = element.ownerDocument;
    const point = RenderedCaret._caretAt(doc, x, y);
    if (!point || !element.contains(point.node)) return null;
    const range = doc.createRange();
    range.setStart(element, 0);
    range.setEnd(point.node, point.offset);
    return range.toString();
  }

  static rawIndex(markdown, shown) {
    const walked = RenderedCaret._walk(markdown, shown);
    const lastWord = shown.match(/(\S+)\s*$/);
    let place = lastWord ? RenderedCaret._nearestEnd(markdown, lastWord[1], walked) : walked;
    if (/\s$/.test(shown) && /\s/.test(markdown[place] || '')) place += 1;
    return place;
  }

  static _walk(markdown, shown) {
    let place = 0;
    for (const character of shown) {
      if (/\s/.test(character)) continue;
      const found = markdown.indexOf(character, place);
      if (found !== -1 && found - place <= LOOKAHEAD) place = found + 1;
    }
    return place;
  }

  static _nearestEnd(markdown, word, place) {
    let nearest = place;
    let distance = Infinity;
    for (let at = markdown.indexOf(word); at !== -1; at = markdown.indexOf(word, at + 1)) {
      if (at > 0 && /[\p{L}\p{N}]/u.test(markdown[at - 1])) continue;
      const end = at + word.length;
      if (Math.abs(end - place) < distance) { nearest = end; distance = Math.abs(end - place); }
    }
    return nearest;
  }

  static _caretAt(doc, x, y) {
    if (typeof doc.caretPositionFromPoint === 'function') {
      const position = doc.caretPositionFromPoint(x, y);
      return position ? { node: position.offsetNode, offset: position.offset } : null;
    }
    if (typeof doc.caretRangeFromPoint === 'function') {
      const range = doc.caretRangeFromPoint(x, y);
      return range ? { node: range.startContainer, offset: range.startOffset } : null;
    }
    return null;
  }
}
