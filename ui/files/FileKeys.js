export default class FileKeys {
  static ACTIONS = {
    ArrowUp: 'previous',
    ArrowDown: 'next',
    Home: 'first',
    End: 'last',
    Enter: 'open',
    Backspace: 'parent',
    F2: 'rename',
    Delete: 'trash',
    Escape: 'escape',
  };

  static action(event) {
    if (!event || FileKeys._inTextBox(event.target)) return null;
    if (event.ctrlKey || event.metaKey) return null;
    if (event.altKey) return event.key === 'ArrowUp' ? 'parent' : null;
    return FileKeys.ACTIONS[event.key] || null;
  }

  static _inTextBox(target) {
    const tag = target && target.tagName ? String(target.tagName).toLowerCase() : '';
    return tag === 'input' || tag === 'textarea';
  }
}
