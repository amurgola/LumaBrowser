export default class SelectMenuPlacement {
  static GAP = 4;
  static MARGIN = 8;
  static MAX_HEIGHT = 340;
  static MAX_WIDTH = 560;

  static place({ anchor, viewport, content, covered = null }) {
    const bounds = SelectMenuPlacement.boundsAround(anchor, viewport, covered);
    const width = SelectMenuPlacement._width(anchor, bounds, content);
    const left = SelectMenuPlacement._left(anchor, bounds, width);
    const roomBelow = bounds.bottom - anchor.bottom - SelectMenuPlacement.GAP - SelectMenuPlacement.MARGIN;
    const roomAbove = anchor.top - bounds.top - SelectMenuPlacement.GAP - SelectMenuPlacement.MARGIN;
    const wanted = Math.min(content.height, SelectMenuPlacement.MAX_HEIGHT);
    const above = roomBelow < wanted && roomAbove > roomBelow;
    const maxHeight = Math.max(0, Math.floor(Math.min(SelectMenuPlacement.MAX_HEIGHT, above ? roomAbove : roomBelow)));
    return {
      left,
      width,
      maxHeight,
      above,
      top: above ? null : Math.round(anchor.bottom + SelectMenuPlacement.GAP),
      bottom: above ? Math.round(viewport.height - anchor.top + SelectMenuPlacement.GAP) : null,
    };
  }

  static boundsAround(anchor, viewport, covered) {
    const bounds = { left: 0, top: 0, right: viewport.width, bottom: viewport.height };
    if (!covered || covered.right <= covered.left || covered.bottom <= covered.top) return bounds;
    if (covered.bottom <= anchor.top) bounds.top = covered.bottom;
    else if (covered.top >= anchor.bottom) bounds.bottom = covered.top;
    if (covered.right <= anchor.left) bounds.left = covered.right;
    else if (covered.left >= anchor.left + anchor.width) bounds.right = covered.left;
    return bounds;
  }

  static _width(anchor, bounds, content) {
    const wanted = Math.max(anchor.width, Math.min(content.width, SelectMenuPlacement.MAX_WIDTH));
    return Math.round(Math.min(wanted, bounds.right - bounds.left - SelectMenuPlacement.MARGIN * 2));
  }

  static _left(anchor, bounds, width) {
    const farthest = bounds.right - SelectMenuPlacement.MARGIN - width;
    return Math.round(Math.max(bounds.left + SelectMenuPlacement.MARGIN, Math.min(anchor.left, farthest)));
  }
}
