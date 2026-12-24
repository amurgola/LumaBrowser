export default class FuzzyPath {
  static LIMIT = 50;
  static SEPARATORS = '/._- ';

  static rank(paths, query, limit = FuzzyPath.LIMIT) {
    const needle = String(query || '').replace(/\s+/g, '').toLowerCase();
    if (!needle) return paths.slice(0, limit).map((path) => ({ path, score: 0, marks: [] }));
    const hits = [];
    for (const path of paths) {
      const hit = FuzzyPath.match(path, needle);
      if (hit) hits.push(hit);
    }
    hits.sort((a, b) => b.score - a.score || a.path.length - b.path.length || (a.path < b.path ? -1 : 1));
    return hits.slice(0, limit);
  }

  static match(path, needle) {
    const hay = path.toLowerCase();
    const nameStart = path.lastIndexOf('/') + 1;
    const candidates = [
      FuzzyPath._run(hay, needle, hay.indexOf(needle, nameStart)),
      FuzzyPath._run(hay, needle, hay.indexOf(needle)),
      FuzzyPath._fromTheEnd(hay, needle),
      FuzzyPath._fromTheStart(hay, needle),
    ].filter(Boolean);
    let best = null;
    for (const marks of candidates) {
      const score = FuzzyPath._score(path, marks, nameStart);
      if (!best || score > best.score) best = { path, score, marks };
    }
    return best;
  }

  static _run(hay, needle, index) {
    if (index < 0) return null;
    return Array.from({ length: needle.length }, (_, offset) => index + offset);
  }

  static _fromTheEnd(hay, needle) {
    const marks = new Array(needle.length);
    let before = hay.length;
    for (let i = needle.length - 1; i >= 0; i--) {
      const at = hay.lastIndexOf(needle[i], before - 1);
      if (at < 0) return null;
      marks[i] = at;
      before = at;
    }
    return marks;
  }

  static _fromTheStart(hay, needle) {
    const marks = [];
    let from = 0;
    for (const letter of needle) {
      const at = hay.indexOf(letter, from);
      if (at < 0) return null;
      marks.push(at);
      from = at + 1;
    }
    return marks;
  }

  static _score(path, marks, nameStart) {
    let score = 0;
    for (let i = 0; i < marks.length; i++) {
      const at = marks[i];
      score += 1;
      if (i > 0 && marks[i - 1] === at - 1) score += 4;
      if (FuzzyPath._startsWord(path, at)) score += 3;
      if (at >= nameStart) score += 2;
    }
    if (marks[0] === nameStart) score += 6;
    return score - path.length * 0.01;
  }

  static _startsWord(path, at) {
    if (at === 0) return true;
    const previous = path[at - 1];
    if (FuzzyPath.SEPARATORS.includes(previous)) return true;
    const letter = path[at];
    return letter !== letter.toLowerCase() && previous === previous.toLowerCase() && previous !== previous.toUpperCase();
  }
}
