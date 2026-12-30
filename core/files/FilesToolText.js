const ByteLadder = require('../shared/format/ByteLadder');

class FilesToolText {
  static entryLine(entry, { fullPath = false } = {}) {
    const shown = `${fullPath ? entry.path : entry.name}${entry.folder ? '/' : ''}`;
    const facts = [entry.kind, entry.folder ? null : FilesToolText.size(entry.size), FilesToolText._changed(entry.modifiedMs), entry.link ? 'link' : null];
    return `${shown}  (${facts.filter(Boolean).join(', ')})`;
  }

  static places({ places, volumes }) {
    const folders = places.map((place) => `${place.label}: ${place.path}`);
    const drives = volumes.map((volume) => `${volume.label}: ${volume.path}${FilesToolText._space(volume)}`);
    return ['[The user\'s folders]', ...folders, '', '[Drives]', ...(drives.length ? drives : ['(none found)'])].join('\n');
  }

  static listing(listed, entries, { hiddenLeftOut = 0 } = {}) {
    const notes = [
      `${listed.total} item${listed.total === 1 ? '' : 's'}`,
      entries.length < listed.total - hiddenLeftOut ? `first ${entries.length} shown` : null,
      hiddenLeftOut ? `${hiddenLeftOut} hidden not shown` : null,
    ];
    const head = `[${listed.path} | ${notes.filter(Boolean).join(' | ')}]`;
    return [head, ...(entries.length ? entries.map((entry) => FilesToolText.entryLine(entry)) : ['(nothing to show)'])].join('\n');
  }

  static found(found, query) {
    const count = `${found.matches.length} match${found.matches.length === 1 ? '' : 'es'} for "${query}"`;
    const reach = found.complete ? null : 'the search stopped early: name a narrower folder to see the rest';
    const head = `[${count} under ${found.root}${reach ? ` | ${reach}` : ''}]`;
    return [head, ...found.matches.map((entry) => FilesToolText.entryLine(entry, { fullPath: true }))].join('\n');
  }

  static part(read) {
    const end = read.offset + read.text.length;
    const more = read.nextOffset == null ? 'end of file' : `more follows: call again with offset ${read.nextOffset}`;
    const head = `[${read.path} | characters ${read.offset} to ${end} of ${read.totalChars} | ${more}]`;
    return [head, read.description, read.note, read.text].filter(Boolean).join('\n');
  }

  static size(bytes) {
    return bytes == null ? null : ByteLadder.format(bytes, { zero: '0 B' });
  }

  static _space(volume) {
    return volume.totalBytes ? `  (${ByteLadder.format(volume.freeBytes, { zero: '0 B' })} free of ${ByteLadder.format(volume.totalBytes)})` : '';
  }

  static _changed(modifiedMs) {
    if (modifiedMs == null) return null;
    const at = new Date(modifiedMs);
    const two = (number) => String(number).padStart(2, '0');
    return `changed ${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())} ${two(at.getHours())}:${two(at.getMinutes())}`;
  }
}

module.exports = FilesToolText;
