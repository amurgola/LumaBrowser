class Accelerators {
  static IS_MAC = process.platform === 'darwin';

  static MAIN_HANDLED = new Set([
    'reload', 'hard-reload', 'back', 'forward', 'stop',
    'zoom-in', 'zoom-out', 'zoom-reset', 'devtools', 'print', 'fullscreen',
    'view-source', 'save-page', 'copy-address',
  ]);

  static LETTER_ACTIONS = {
    t: (shift) => (shift ? 'reopen-closed' : 'new-tab'),
    w: () => 'close-tab',
    n: (shift) => (shift ? 'new-private-window' : 'new-tab'),
    r: (shift) => (shift ? 'hard-reload' : 'reload'),
    l: () => 'focus-url',
    f: () => 'find',
    g: (shift) => (shift ? 'find-prev' : 'find-next'),
    d: (shift) => (shift ? null : 'bookmark'),
    u: (shift) => (shift ? 'runtime-trace' : 'view-source'),
    s: (shift) => (shift ? null : 'save-page'),
    c: (shift) => (shift ? 'copy-address' : null),
    h: () => 'history',
    e: (shift) => (shift ? 'files' : null),
    p: () => 'print',
    '=': () => 'zoom-in',
    '+': () => 'zoom-in',
    '-': () => 'zoom-out',
    '0': () => 'zoom-reset',
    '`': (shift) => (shift ? 'new-terminal' : 'toggle-terminal'),
    '~': () => 'new-terminal',
  };

  static TERMINAL_SHIFT_ACTIONS = { t: 'new-tab', w: 'close-tab', n: 'new-private-window', l: 'focus-url', f: 'find' };
  static ZOOM_KEYS = new Set(['=', '+', '-', '0']);
  static TERMINAL_KEYS = new Set(['`', '~']);
  static EDITOR_LETTERS = new Set(['f', 'g', 'h', 'd', 'l', 'p', 'w']);
  static EDITOR_ALT_KEYS = new Set(['ArrowLeft', 'ArrowRight']);

  static match(input, ctx = {}) {
    if (!Accelerators._isKeyDown(input)) return null;
    const keys = Accelerators._readKeys(input);
    if (Accelerators._isAltGr(input, keys)) return null;
    if (ctx.editor && Accelerators._isEditorChord(keys)) return null;
    if (ctx.terminal && !Accelerators.IS_MAC) return Accelerators._matchInTerminal(keys);
    if (!keys.mod && !keys.alt) return Accelerators._matchUnmodified(keys, ctx);
    if (keys.alt && !keys.mod) return Accelerators._matchAltChord(keys);
    return Accelerators._matchPrimaryChord(keys);
  }

  static _isKeyDown(input) {
    return !!input && input.type === 'keyDown';
  }

  static _readKeys(input) {
    const key = input.key || '';
    return {
      key,
      lower: key.length === 1 ? key.toLowerCase() : key,
      mod: Accelerators._primaryModifier(input),
      shift: !!input.shift,
      alt: !!input.alt,
    };
  }

  static _primaryModifier(input) {
    return Accelerators.IS_MAC ? !!input.meta : !!input.control;
  }

  static _isAltGr(input, keys) {
    return !Accelerators.IS_MAC && !!input.control && keys.alt;
  }

  static _matchInTerminal(keys) {
    if (keys.alt) return null;
    if (!keys.mod) return keys.key === 'F11' ? 'fullscreen' : (keys.key === 'F12' ? 'devtools' : null);
    const tabAction = Accelerators._matchTabKey(keys);
    if (tabAction) return tabAction === 'hard-reload' ? null : tabAction;
    if (Accelerators.ZOOM_KEYS.has(keys.lower) || Accelerators.TERMINAL_KEYS.has(keys.lower)) return Accelerators._matchLetter(keys);
    if (!keys.shift || !Object.prototype.hasOwnProperty.call(Accelerators.TERMINAL_SHIFT_ACTIONS, keys.lower)) return null;
    return Accelerators.TERMINAL_SHIFT_ACTIONS[keys.lower];
  }

  static _isEditorChord(keys) {
    if (keys.mod && !keys.alt) return Accelerators.EDITOR_LETTERS.has(keys.lower);
    if (keys.alt && !keys.mod) return Accelerators.EDITOR_ALT_KEYS.has(keys.key);
    return keys.key === 'F3';
  }

  static _matchUnmodified({ key, shift }, ctx) {
    if (key === 'F5') return shift ? 'hard-reload' : 'reload';
    if (key === 'F6') return 'focus-url';
    if (key === 'F3') return shift ? 'find-prev' : 'find-next';
    if (key === 'F12') return 'devtools';
    if (key === 'F11') return 'fullscreen';
    if (key === 'Escape' && ctx.fullscreen) return 'exit-fullscreen';
    if (key === 'Escape' && ctx.loading) return 'stop';
    return null;
  }

  static _matchAltChord({ key, lower }) {
    if (key === 'ArrowLeft') return 'back';
    if (key === 'ArrowRight') return 'forward';
    if (!Accelerators.IS_MAC && lower === 'd') return 'focus-url';
    return null;
  }

  static _matchPrimaryChord(keys) {
    return Accelerators._matchMacChord(keys)
      || Accelerators._matchTabKey(keys)
      || Accelerators._matchLetter(keys);
  }

  static _matchMacChord({ key, shift, alt }) {
    if (!Accelerators.IS_MAC) return null;
    if (key === '[' && !shift) return 'back';
    if (key === ']' && !shift) return 'forward';
    if (alt && key === 'ArrowRight') return 'next-tab';
    if (alt && key === 'ArrowLeft') return 'prev-tab';
    return null;
  }

  static _matchTabKey({ key, shift }) {
    if (key === 'Tab') return shift ? 'prev-tab' : 'next-tab';
    if (key === 'PageDown') return 'next-tab';
    if (key === 'PageUp') return 'prev-tab';
    if (key === 'F4') return 'close-tab';
    if (key === 'F5') return 'hard-reload';
    if (/^[1-8]$/.test(key)) return `select-tab-${key}`;
    if (key === '9') return 'select-last-tab';
    return null;
  }

  static _matchLetter({ lower, shift }) {
    const action = Object.prototype.hasOwnProperty.call(Accelerators.LETTER_ACTIONS, lower)
      ? Accelerators.LETTER_ACTIONS[lower]
      : null;
    return action ? action(shift) : null;
  }
}

module.exports = Accelerators;
