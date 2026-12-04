import Dom from '../../dom/Dom.js';
import HtmlEscaper from '../../format/HtmlEscaper.js';

export default class PlacementButtons {
  static small(label, variant = '', iconSvg = '') {
    const cls = 'luma-btn luma-btn--sm' + (variant ? ' ' + variant : '');
    const button = Dom.el('button', cls, iconSvg ? iconSvg + '<span>' + HtmlEscaper.escape(label) + '</span>' : HtmlEscaper.escape(label));
    button.type = 'button';
    return button;
  }

  static icon(iconSvg, label) {
    const button = Dom.el('button', 'luma-btn luma-btn--sm ghost', iconSvg);
    button.type = 'button';
    button.title = label;
    button.setAttribute('aria-label', label);
    return button;
  }
}
