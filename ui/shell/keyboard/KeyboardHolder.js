export default class KeyboardHolder {
  static toChrome() {
    KeyboardHolder._ask('focusChrome');
  }

  static toPage() {
    KeyboardHolder._ask('focusPage');
  }

  static _ask(way) {
    if (window.tabAPI && typeof window.tabAPI[way] === 'function') window.tabAPI[way]();
  }
}
