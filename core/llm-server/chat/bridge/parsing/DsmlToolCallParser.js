const XmlToolCallParser = require('./XmlToolCallParser');

class DsmlToolCallParser {
  static BAR = '[｜|]';

  static TAG = `(?:${DsmlToolCallParser.BAR}DSML${DsmlToolCallParser.BAR}\\s*|atem:)`;

  static OPEN = new RegExp(`<${DsmlToolCallParser.TAG}(?:calls|tool_calls|function_calls|invoke\\b)`, 'i');

  static EARLY = /<\uFF5CDS|<\|DSML|<atem:/;

  static INVOKE = new RegExp(
    `<${DsmlToolCallParser.TAG}invoke\\s+name="([^"]+)"\\s*>([\\s\\S]*?)(</${DsmlToolCallParser.TAG}invoke>|$)`,
    'gi',
  );

  static PARAM = new RegExp(
    `<${DsmlToolCallParser.TAG}parameter\\s+name="([^"]+)"(?:\\s+string="(true|false)")?\\s*>([\\s\\S]*?)</${DsmlToolCallParser.TAG}parameter>`,
    'gi',
  );

  static ARGUMENT_WRAPPERS = ['params', 'arguments'];

  static hasOpener(content) {
    return DsmlToolCallParser.OPEN.test(String(content || ''));
  }

  static parseAll(content) {
    if (!content) return [];
    const s = String(content);
    if (!DsmlToolCallParser.hasOpener(s)) return [];
    const out = [];
    const re = new RegExp(DsmlToolCallParser.INVOKE.source, 'gi');
    let m;
    while ((m = re.exec(s)) !== null) {
      const closed = m[3] !== '';
      const params = DsmlToolCallParser.parseParams(m[2]);
      if (!closed && params.count === 0) continue;
      const call = { tool: m[1], params: DsmlToolCallParser._arguments(params.values) };
      if (!closed) call.__repaired = true;
      out.push(call);
      if (m[0].length === 0) re.lastIndex += 1;
    }
    return out;
  }

  static parseFirst(content) {
    const calls = DsmlToolCallParser.parseAll(content);
    return calls.length ? calls[0] : null;
  }

  static parseParams(body) {
    const values = {};
    let count = 0;
    const re = new RegExp(DsmlToolCallParser.PARAM.source, 'gi');
    let pm;
    while ((pm = re.exec(String(body || ''))) !== null) {
      const raw = pm[3].trim();
      values[pm[1]] = pm[2] === 'true' ? raw : XmlToolCallParser.coerceParam(raw);
      count += 1;
    }
    return { values, count };
  }

  static toolName(buf) {
    const m = new RegExp(`<${DsmlToolCallParser.TAG}invoke\\s+name="([^"]+)"`, 'i').exec(String(buf || ''));
    return m ? m[1] : null;
  }

  static paramValue(buf, key, max) {
    const re = new RegExp(
      `<${DsmlToolCallParser.TAG}parameter\\s+name="${key}"[^>]*>([\\s\\S]{1,${max}}?)</${DsmlToolCallParser.TAG}parameter>`,
      'i',
    );
    const m = re.exec(String(buf || ''));
    return m ? m[1].trim() : null;
  }

  static _arguments(values) {
    const keys = Object.keys(values);
    if (keys.length !== 1 || !DsmlToolCallParser.ARGUMENT_WRAPPERS.includes(keys[0])) return values;
    const wrapped = values[keys[0]];
    return wrapped && typeof wrapped === 'object' && !Array.isArray(wrapped) ? wrapped : values;
  }
}

module.exports = DsmlToolCallParser;
