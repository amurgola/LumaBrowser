const SAME_LINE_PX = 1;

export default class CaretLines {
  static onFirstLine(surface, index) {
    if (surface.text.lastIndexOf('\n', index - 1) !== -1) return false;
    return CaretLines._top(surface, index) <= CaretLines._top(surface, 0) + SAME_LINE_PX;
  }

  static onLastLine(surface, index) {
    const { text } = surface;
    if (text.indexOf('\n', index) !== -1) return false;
    return CaretLines._top(surface, index) >= CaretLines._top(surface, text.length) - SAME_LINE_PX;
  }

  static column(surface, index) {
    return index - CaretLines._lineStart(surface, index);
  }

  static onFirstLineAt(surface, column) {
    return Math.min(column, CaretLines._lineEnd(surface, 0));
  }

  static onLastLineAt(surface, column) {
    const { length } = surface.text;
    return Math.min(CaretLines._lineStart(surface, length) + column, length);
  }

  static _lineStart(surface, index) {
    const top = CaretLines._top(surface, index);
    let low = surface.text.lastIndexOf('\n', index - 1) + 1;
    let high = index;
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      if (CaretLines._top(surface, middle) >= top - SAME_LINE_PX) high = middle; else low = middle + 1;
    }
    return low;
  }

  static _lineEnd(surface, index) {
    const { text } = surface;
    const top = CaretLines._top(surface, index);
    const breakAt = text.indexOf('\n', index);
    let low = index;
    let high = breakAt === -1 ? text.length : breakAt;
    while (low < high) {
      const middle = Math.ceil((low + high) / 2);
      if (CaretLines._top(surface, middle) <= top + SAME_LINE_PX) low = middle; else high = middle - 1;
    }
    return low;
  }

  static _top(surface, index) {
    return surface.pointAt(index).top;
  }
}
