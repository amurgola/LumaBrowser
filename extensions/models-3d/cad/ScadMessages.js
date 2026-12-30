class ScadMessages {
  static ERROR = /^(ERROR|TRACE):|parser error|^Can't parse file/i;
  static WARNING = /^(WARNING|DEPRECATED|UI-WARNING|FONT-WARNING|EXPORT-WARNING):/;
  static ECHO = /^ECHO:/;
  static EMPTY = /top level object is empty/i;
  static LINE_LIMIT = 30;
  static FILE_NAME = / in file \/?part\.scad/g;

  static read(lines) {
    const clean = (lines || []).map((line) => String(line).replace(ScadMessages.FILE_NAME, '').trim()).filter(Boolean);
    return {
      errors: ScadMessages._pick(clean, ScadMessages.ERROR),
      warnings: ScadMessages._pick(clean, ScadMessages.WARNING),
      echoes: ScadMessages._pick(clean, ScadMessages.ECHO),
      empty: clean.some((line) => ScadMessages.EMPTY.test(line)),
    };
  }

  static _pick(lines, pattern) {
    return lines.filter((line) => pattern.test(line)).slice(0, ScadMessages.LINE_LIMIT);
  }
}

module.exports = ScadMessages;
