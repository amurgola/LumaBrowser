export default class SelectMenuKeys {
  static PAGE = 8;

  static opening(event) {
    if (event.isComposing || event.ctrlKey || event.metaKey) return null;
    if (['Enter', ' ', 'ArrowDown', 'ArrowUp', 'F4'].includes(event.key)) return { text: '' };
    if (event.altKey) return null;
    return SelectMenuKeys._isCharacter(event) ? { text: event.key } : null;
  }

  static intent(event, { filtering, typing = false }) {
    if (event.isComposing) return null;
    if (event.key === 'Escape' || (event.altKey && event.key === 'ArrowUp')) return { kind: 'close' };
    if (event.key === 'Enter') return { kind: 'pick' };
    if (event.key === 'Tab') return { kind: 'leave' };
    if (event.key === 'ArrowDown') return { kind: 'move', delta: 1 };
    if (event.key === 'ArrowUp') return { kind: 'move', delta: -1 };
    if (event.key === 'PageDown') return { kind: 'move', delta: SelectMenuKeys.PAGE };
    if (event.key === 'PageUp') return { kind: 'move', delta: -SelectMenuKeys.PAGE };
    return filtering ? null : SelectMenuKeys._unfilteredIntent(event, typing);
  }

  static _unfilteredIntent(event, typing) {
    if (event.key === 'Home') return { kind: 'edge', which: 'first' };
    if (event.key === 'End') return { kind: 'edge', which: 'last' };
    if (event.key === ' ') return typing ? { kind: 'type', text: ' ' } : { kind: 'pick' };
    if (event.ctrlKey || event.metaKey || event.altKey) return null;
    return SelectMenuKeys._isCharacter(event) ? { kind: 'type', text: event.key } : null;
  }

  static _isCharacter(event) {
    return typeof event.key === 'string' && event.key.length === 1 && event.key !== ' ';
  }
}
