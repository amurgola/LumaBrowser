const COPIED_STYLES = [
  'boxSizing', 'width', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'borderTopWidth',
  'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth', 'borderStyle', 'fontFamily', 'fontSize', 'fontWeight',
  'fontStyle', 'letterSpacing', 'lineHeight', 'textTransform', 'wordSpacing', 'tabSize', 'whiteSpace', 'overflowWrap',
  'wordBreak', 'scrollbarGutter', 'overflowY',
];

export default class FieldGeometry {
  static pointAt(textarea, index) {
    const doc = textarea.ownerDocument;
    const copy = FieldGeometry._copyOf(textarea, doc);
    copy.textContent = textarea.value.slice(0, index);
    const marker = doc.createElement('span');
    marker.textContent = textarea.value.slice(index, index + 1) || '.';
    copy.appendChild(marker);
    doc.body.appendChild(copy);
    const point = {
      left: marker.offsetLeft - textarea.scrollLeft,
      top: marker.offsetTop - textarea.scrollTop,
      height: marker.offsetHeight,
    };
    copy.remove();
    return point;
  }

  static _copyOf(textarea, doc) {
    const copy = doc.createElement('div');
    const style = doc.defaultView.getComputedStyle(textarea);
    for (const name of COPIED_STYLES) copy.style[name] = style[name];
    Object.assign(copy.style, { position: 'absolute', visibility: 'hidden', top: '0', left: '-9999px', height: 'auto' });
    return copy;
  }
}
