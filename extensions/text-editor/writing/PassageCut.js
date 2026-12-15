const RADIUS = 400;

class PassageCut {
  static RADIUS = RADIUS;

  static around(text, start, end = start, radius = RADIUS) {
    const source = String(text || '');
    let from = Math.max(0, start - radius);
    let to = Math.min(source.length, end + radius);
    while (from > 0 && /\S/.test(source[from - 1])) from -= 1;
    while (to < source.length && /\S/.test(source[to])) to += 1;
    const body = source.slice(from, to).trim();
    return { start: from, end: to, text: `${from > 0 ? '...' : ''}${body}${to < source.length ? '...' : ''}` };
  }

  static spread(hits, count) {
    if (hits.length <= count) return hits;
    if (count <= 1) return [hits[hits.length - 1]];
    const picked = [];
    for (let index = 0; index < count; index += 1) picked.push(hits[Math.round((index * (hits.length - 1)) / (count - 1))]);
    return picked;
  }
}

module.exports = PassageCut;
