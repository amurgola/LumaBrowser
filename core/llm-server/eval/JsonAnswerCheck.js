const ExpectationMatcher = require('./ExpectationMatcher');

class JsonAnswerCheck {
  static FENCE = /```(?:json)?\s*\n([\s\S]*?)```/i;
  static NO_JSON = 'no JSON in the reply';
  static DETAIL_LIMIT = 160;
  static MATCHER_KEYS = ['equals', 'type', 'length', 'regex', 'contains', 'oneOf', 'gte', 'lte', 'exists'];

  static results(spec, text) {
    return new JsonAnswerCheck(spec, text).results();
  }

  static find(text) {
    const trimmed = String(text == null ? '' : text).trim();
    const whole = JsonAnswerCheck._parse(trimmed);
    if (whole) return { value: whole.value, whole: true };
    const fenced = JsonAnswerCheck.FENCE.exec(trimmed);
    const inner = (fenced && JsonAnswerCheck._parse(fenced[1].trim())) || JsonAnswerCheck._parse(JsonAnswerCheck._outermost(trimmed));
    return inner ? { value: inner.value, whole: false } : null;
  }

  static same(actual, expected) {
    if (Array.isArray(expected)) {
      return Array.isArray(actual) && actual.length === expected.length && expected.every((item, i) => JsonAnswerCheck.same(actual[i], item));
    }
    if (expected && typeof expected === 'object') {
      if (JsonAnswerCheck.typeOf(actual) !== 'object') return false;
      const keys = Object.keys(expected);
      return keys.length === Object.keys(actual).length && keys.every((key) => key in actual && JsonAnswerCheck.same(actual[key], expected[key]));
    }
    return actual === expected;
  }

  static typeOf(value) {
    if (value === null) return 'null';
    return Array.isArray(value) ? 'array' : typeof value;
  }

  static at(value, path) {
    return String(path).split('.').reduce((node, key) => (node == null ? undefined : node[key]), value);
  }

  static matches(matcher, actual) {
    const isRule = JsonAnswerCheck.typeOf(matcher) === 'object' && JsonAnswerCheck.MATCHER_KEYS.some((key) => key in matcher);
    if (!isRule) return JsonAnswerCheck.same(actual, matcher);
    const { equals, type, length, ...valueRule } = matcher;
    if ('equals' in matcher && !JsonAnswerCheck.same(actual, equals)) return false;
    if ('type' in matcher && !JsonAnswerCheck._hasType(actual, type)) return false;
    if ('length' in matcher && !(Array.isArray(actual) && actual.length === length)) return false;
    return !Object.keys(valueRule).length || ExpectationMatcher.matchValue(valueRule, actual);
  }

  constructor(spec, text) {
    this._spec = spec || {};
    this._found = JsonAnswerCheck.find(text);
  }

  results() {
    return [this._validity(), ...this._wholeness(), ...this._equality(), ...this._keySet(), ...this._fields()];
  }

  _validity() {
    return { name: 'answer has valid JSON', passed: !!this._found, detail: this._found ? '' : JsonAnswerCheck.NO_JSON };
  }

  _wholeness() {
    if (this._spec.only === false) return [];
    const whole = !!this._found && this._found.whole;
    return [{ name: 'answer is only the JSON', passed: whole, detail: whole ? '' : this._missingOr('the reply has text or a code fence around the JSON') }];
  }

  _equality() {
    if (!('equals' in this._spec)) return [];
    return [this._graded('JSON equals the expected value', (value) => JsonAnswerCheck.same(value, this._spec.equals), (value) => value)];
  }

  _keySet() {
    const keys = this._spec.keys;
    if (!Array.isArray(keys)) return [];
    const exact = (value) => JsonAnswerCheck.typeOf(value) === 'object' && JsonAnswerCheck.same(Object.keys(value).sort(), keys.slice().sort());
    return [this._graded(`JSON has exactly the keys ${keys.join(', ')}`, exact, (value) => Object.keys(Object(value)))];
  }

  _fields() {
    return Object.entries(this._spec.fields || {}).map(([path, matcher]) => this._graded(
      `JSON ${path} is as expected`,
      (value) => JsonAnswerCheck.matches(matcher, JsonAnswerCheck.at(value, path)),
      (value) => JsonAnswerCheck.at(value, path),
    ));
  }

  _graded(name, test, shown) {
    if (!this._found) return { name, passed: false, detail: JsonAnswerCheck.NO_JSON };
    const passed = !!test(this._found.value);
    return { name, passed, detail: passed ? '' : `got ${JsonAnswerCheck._quote(shown(this._found.value))}` };
  }

  _missingOr(detail) {
    return this._found ? detail : JsonAnswerCheck.NO_JSON;
  }

  static _hasType(actual, type) {
    if (type === 'integer') return Number.isInteger(actual);
    return JsonAnswerCheck.typeOf(actual) === type;
  }

  static _parse(text) {
    if (!text) return null;
    try {
      return { value: JSON.parse(text) };
    } catch (_) {
      return null;
    }
  }

  static _outermost(text) {
    const starts = [text.indexOf('{'), text.indexOf('[')].filter((index) => index >= 0);
    if (!starts.length) return '';
    const start = Math.min(...starts);
    const end = text.lastIndexOf(text[start] === '{' ? '}' : ']');
    return end > start ? text.slice(start, end + 1) : '';
  }

  static _quote(value) {
    const text = value === undefined ? 'nothing' : JSON.stringify(value);
    return text.length > JsonAnswerCheck.DETAIL_LIMIT ? `${text.slice(0, JsonAnswerCheck.DETAIL_LIMIT)}...` : text;
  }
}

module.exports = JsonAnswerCheck;
