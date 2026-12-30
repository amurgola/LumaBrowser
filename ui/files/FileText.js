import ByteFormatter from '/llm-ui/js/format/ByteFormatter.js';

export default class FileText {
  static KINDS = {
    folder: 'Folder', document: 'Document', text: 'Text', sheet: 'Spreadsheet', image: 'Image', video: 'Video',
    audio: 'Audio', archive: 'Archive', code: 'Code', app: 'Program', model: 'AI model', file: 'File',
  };

  static DAY_MS = 24 * 60 * 60 * 1000;

  static kind(entry) {
    const extension = FileText._extension(entry.name).toUpperCase();
    if (entry.folder || !extension) return FileText.KINDS[entry.kind] || FileText.KINDS.file;
    return entry.kind === 'file' ? `${extension} file` : `${FileText.KINDS[entry.kind] || FileText.KINDS.file} (${extension})`;
  }

  static size(entry) {
    return entry.folder || entry.size == null ? '' : ByteFormatter.bytes(entry.size, { zero: '0 B' });
  }

  static modified(modifiedMs, now = Date.now()) {
    if (modifiedMs == null) return '';
    const at = new Date(modifiedMs);
    const time = at.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    const days = Math.round((FileText._dayStart(now) - FileText._dayStart(modifiedMs)) / FileText.DAY_MS);
    if (days === 0) return `Today ${time}`;
    if (days === 1) return `Yesterday ${time}`;
    const sameYear = at.getFullYear() === new Date(now).getFullYear();
    const date = at.toLocaleDateString(undefined, sameYear ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' });
    return sameYear ? `${date} ${time}` : date;
  }

  static folderStatus({ shown, total, hidden, query, outOf = 0 }) {
    const hiddenNote = hidden ? `, ${hidden} hidden` : '';
    const cutNote = outOf ? ` This folder holds ${outOf} entries; only the first ${total + hidden} are listed.` : '';
    if (query) return `${shown} of ${FileText.items(total)} match "${query}". Press Enter to look in the folders inside this one too.${cutNote}`;
    return `${FileText.items(total)}${hiddenNote}${cutNote ? `.${cutNote}` : ''}`;
  }

  static searchStatus({ found, query, folder, complete }) {
    const reach = complete ? '' : ' The search stopped early: open a folder closer to what you are looking for to see the rest.';
    return `${found} found for "${query}" in ${folder} and the folders inside it.${reach}`;
  }

  static items(count) {
    return `${count} item${count === 1 ? '' : 's'}`;
  }

  static empty({ query, searched }) {
    if (searched) return `Nothing named like "${query}" was found here.`;
    return query ? `Nothing in this folder matches "${query}".` : 'This folder is empty.';
  }

  static _extension(name) {
    const text = String(name || '');
    const dot = text.lastIndexOf('.');
    return dot > 0 ? text.slice(dot + 1) : '';
  }

  static _dayStart(ms) {
    const day = new Date(ms);
    return new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime();
  }
}
