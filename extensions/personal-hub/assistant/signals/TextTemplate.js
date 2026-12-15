class TextTemplate {
  static MAX_LENGTH = 300;
  static MASK = '#';
  static VARIABLE_PARTS = [
    /https?:\/\/\S+/gi,
    /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi,
    /\b\d{4}-\d{2}-\d{2}[t ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?z?\b/gi,
    /\b[0-9a-f]*\d[0-9a-f]*\b/gi,
    /"[^"]*"|'[^']*'/g,
    /\d+/g,
  ];

  static of(text) {
    let template = String(text || '').toLowerCase();
    for (const pattern of TextTemplate.VARIABLE_PARTS) template = template.replace(pattern, TextTemplate.MASK);
    return template.replace(/\s+/g, ' ').trim().slice(0, TextTemplate.MAX_LENGTH);
  }

  static sameShape(text, other) {
    if (!text || !other || String(text).trim() === String(other).trim()) return false;
    const template = TextTemplate.of(text);
    return template.includes(TextTemplate.MASK) && template === TextTemplate.of(other);
  }
}

module.exports = TextTemplate;
