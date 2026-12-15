export default class RangeMap {
  static back(hunks, start, end) {
    return RangeMap._carry(hunks, start, end, 'after', 'inserted', 'before', 'removed');
  }

  static forward(hunks, start, end) {
    return RangeMap._carry(hunks, start, end, 'before', 'removed', 'after', 'inserted');
  }

  static undo(hunks, text) {
    let result = text;
    for (let index = hunks.length - 1; index >= 0; index -= 1) {
      const hunk = hunks[index];
      result = result.slice(0, hunk.after) + hunk.removed + result.slice(hunk.after + hunk.inserted.length);
    }
    return result;
  }

  static _carry(hunks, start, end, fromKey, fromText, toKey, toText) {
    let from = start;
    let to = end;
    for (let index = hunks.length - 1; index >= 0; index -= 1) {
      const hunk = hunks[index];
      const hunkStart = hunk[fromKey];
      const hunkEnd = hunkStart + hunk[fromText].length;
      const shift = hunk[toText].length - hunk[fromText].length;
      if (from >= hunkEnd) from += shift;
      else if (from >= hunkStart) from = hunk[toKey];
      if (to >= hunkEnd && to > hunkStart) to += shift;
      else if (to > hunkStart) to = hunk[toKey] + hunk[toText].length;
    }
    return [from, to];
  }
}
