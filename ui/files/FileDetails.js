import FileText from './FileText.js';

export default class FileDetails {
  static none() {
    return { shown: false, name: '', icon: '#fx-kind-file', facts: [], imageUrl: '', hasImage: false, text: '', hasText: false, actions: [] };
  }

  static of(entry, preview, { where = '', now = Date.now() } = {}) {
    const look = preview || { kind: 'none' };
    return {
      shown: true,
      name: entry.name,
      icon: `#fx-kind-${entry.kind}`,
      facts: FileDetails._facts(entry, where, now),
      imageUrl: look.kind === 'image' ? look.dataUrl : '',
      hasImage: look.kind === 'image',
      text: look.kind === 'text' ? `${look.text}${look.cut ? '\n...' : ''}` : '',
      hasText: look.kind === 'text',
      actions: FileDetails._actions(entry),
    };
  }

  static _facts(entry, where, now) {
    const facts = [
      { label: 'Kind', value: FileText.kind(entry) },
      { label: 'Size', value: FileText.size(entry) },
      { label: 'Changed', value: FileText.modified(entry.modifiedMs, now) },
      { label: 'In', value: where },
    ];
    return facts.filter((fact) => fact.value).map((fact) => ({ key: fact.label, ...fact }));
  }

  static _actions(entry) {
    return [
      { key: 'open', id: 'open', label: 'Open', tone: '', title: null, disabled: false },
      { key: 'copy-path', id: 'copy-path', label: 'Copy path', tone: 'ghost', title: entry.path, disabled: false },
    ];
  }
}
