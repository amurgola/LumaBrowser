const SuggestionText = require('./suggestion/SuggestionText');

class ReplyJson {
  static parse(reply) {
    const text = SuggestionText.stripWrapping(reply);
    const end = text.lastIndexOf('}');
    for (let start = text.indexOf('{'); start >= 0 && start < end; start = text.indexOf('{', start + 1)) {
      try { return JSON.parse(text.slice(start, end + 1)); } catch (_) {}
    }
    return null;
  }

  static responseFormat(name, schema) {
    return { type: 'json_schema', json_schema: { name, schema } };
  }
}

module.exports = ReplyJson;
