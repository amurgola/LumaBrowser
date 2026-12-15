const TOKEN = /[\p{L}\p{N}_'\u2019]+|\s+|[^\p{L}\p{N}_'\u2019\s]/gu;
const MAX_CELLS = 4000000;
const JOIN_GAP_CHARACTERS = 3;

export default class TextDiff {
  static hunks(oldText, newText) {
    const head = TextDiff._commonHead(oldText, newText);
    const tail = TextDiff._commonTail(oldText, newText, head);
    const oldMiddle = oldText.slice(head, oldText.length - tail);
    const newMiddle = newText.slice(head, newText.length - tail);
    if (!oldMiddle && !newMiddle) return [];
    const hunks = TextDiff._middleHunks(oldMiddle, newMiddle).map((hunk) => ({
      ...hunk, before: hunk.before + head, after: hunk.after + head,
    }));
    return TextDiff._joinClose(hunks, oldText);
  }

  static _commonHead(a, b) {
    const limit = Math.min(a.length, b.length);
    let index = 0;
    while (index < limit && a[index] === b[index]) index += 1;
    return index;
  }

  static _commonTail(a, b, head) {
    const limit = Math.min(a.length, b.length) - head;
    let count = 0;
    while (count < limit && a[a.length - 1 - count] === b[b.length - 1 - count]) count += 1;
    return count;
  }

  static _middleHunks(oldMiddle, newMiddle) {
    const oldTokens = oldMiddle.match(TOKEN) || [];
    const newTokens = newMiddle.match(TOKEN) || [];
    if (!oldTokens.length || !newTokens.length || oldTokens.length * newTokens.length > MAX_CELLS) {
      return [{ before: 0, after: 0, removed: oldMiddle, inserted: newMiddle }];
    }
    return TextDiff._fromScript(TextDiff._script(oldTokens, newTokens), oldTokens, newTokens);
  }

  static _script(oldTokens, newTokens) {
    const rows = oldTokens.length + 1;
    const columns = newTokens.length + 1;
    const lengths = new Uint32Array(rows * columns);
    for (let i = oldTokens.length - 1; i >= 0; i -= 1) {
      for (let j = newTokens.length - 1; j >= 0; j -= 1) {
        lengths[i * columns + j] = oldTokens[i] === newTokens[j]
          ? lengths[(i + 1) * columns + j + 1] + 1
          : Math.max(lengths[(i + 1) * columns + j], lengths[i * columns + j + 1]);
      }
    }
    const script = [];
    let i = 0;
    let j = 0;
    while (i < oldTokens.length || j < newTokens.length) {
      if (i < oldTokens.length && j < newTokens.length && oldTokens[i] === newTokens[j]) { script.push('same'); i += 1; j += 1; }
      else if (j < newTokens.length && (i === oldTokens.length || lengths[i * columns + j + 1] >= lengths[(i + 1) * columns + j])) { script.push('insert'); j += 1; }
      else { script.push('remove'); i += 1; }
    }
    return script;
  }

  static _fromScript(script, oldTokens, newTokens) {
    const hunks = [];
    let oldIndex = 0;
    let newIndex = 0;
    let before = 0;
    let after = 0;
    let open = null;
    for (const step of script) {
      if (step === 'same') {
        if (open) { hunks.push(open); open = null; }
        before += oldTokens[oldIndex].length;
        after += newTokens[newIndex].length;
        oldIndex += 1;
        newIndex += 1;
        continue;
      }
      if (!open) open = { before, after, removed: '', inserted: '' };
      if (step === 'remove') { open.removed += oldTokens[oldIndex]; before += oldTokens[oldIndex].length; oldIndex += 1; }
      else { open.inserted += newTokens[newIndex]; after += newTokens[newIndex].length; newIndex += 1; }
    }
    if (open) hunks.push(open);
    return hunks;
  }

  static _joinClose(hunks, oldText) {
    const joined = [];
    for (const hunk of hunks) {
      const last = joined[joined.length - 1];
      const gap = last ? oldText.slice(last.before + last.removed.length, hunk.before) : null;
      if (last && (gap.length <= JOIN_GAP_CHARACTERS || !gap.trim())) {
        last.removed += gap + hunk.removed;
        last.inserted += gap + hunk.inserted;
      } else {
        joined.push({ ...hunk });
      }
    }
    return joined;
  }
}
