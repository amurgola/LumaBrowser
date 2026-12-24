export default class ModalStack {
  static SHOWN = '.img-modal-wrap:not([hidden]), .ms-overlay:not([hidden])';

  static isTopmost(overlay) {
    const shown = document.querySelectorAll(ModalStack.SHOWN);
    return !shown.length || shown[shown.length - 1] === overlay;
  }

  static raise(overlay) {
    if (overlay && document.body.lastElementChild !== overlay) document.body.appendChild(overlay);
  }
}
