const LINK = /\[\[([^[\]|\n]+?)(?:\|([^[\]\n]*))?\]\]/g;
const FENCE = /^\s{0,3}(`{3,}|~{3,})/;
const MAX_LINE = 200;

class WikilinkParser {
  static links(text) {
    const found = [];
    WikilinkParser._eachLine(text, (line) => {
      for (const match of line.matchAll(LINK)) {
        found.push({ target: match[1].trim(), shown: (match[2] || '').trim(), line: WikilinkParser._clip(line.trim()) });
      }
      return line;
    });
    return found;
  }

  static name(target) {
    return String(target).split('#')[0].trim().replace(/\.md$/i, '');
  }

  static retarget(text, rename) {
    return WikilinkParser._eachLine(text, (line) => line.replace(LINK, (whole, target, shown) => {
      const renamed = rename(WikilinkParser.name(target));
      if (renamed == null) return whole;
      const hash = target.indexOf('#');
      const heading = hash === -1 ? '' : target.slice(hash).trimEnd();
      return `[[${renamed}${heading}${shown != null ? `|${shown}` : ''}]]`;
    }));
  }

  static _eachLine(text, change) {
    let fence = '';
    return String(text).split('\n').map((line) => {
      const opening = line.match(FENCE);
      if (fence) {
        if (opening && opening[1][0] === fence[0] && opening[1].length >= fence.length && !line.trim().slice(opening[1].length)) fence = '';
        return line;
      }
      if (opening) { fence = opening[1]; return line; }
      return change(line);
    }).join('\n');
  }

  static _clip(line) {
    return line.length > MAX_LINE ? `${line.slice(0, MAX_LINE - 3)}...` : line;
  }
}

module.exports = WikilinkParser;
