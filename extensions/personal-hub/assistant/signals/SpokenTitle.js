class SpokenTitle {
  static MAX = 120;
  static ARRIVAL_WORDS = new Set(['you', 'have', 'got', 'a', 'an', 'new', 'direct', 'email', 'emails', 'e-mail', 'e-mails', 'mail', 'mails', 'message', 'messages', 'reply', 'replies', 'mention', 'mentions', 'received', 'arrived']);
  static NEWS_WORDS = new Set(['new', 'received', 'arrived']);
  static WHERE = /\s+(?:in|from)\s+.*$/i;
  static MAIL_OPENING = /^From:\s*(.+?)\s+-(?:\s+|$)/i;
  static FIRST_SENTENCE = /^(.+?[.!?])(\s|$)/;

  static of({ title = '', sender = '', conversation = '', content = '' } = {}) {
    const given = String(title || '').trim();
    if (given && !SpokenTitle._saysNothing(given, sender, conversation)) return given;
    const said = SpokenTitle._firstSentence(content, sender, [given, conversation]);
    return said || SpokenTitle._subject(conversation, sender) || given;
  }

  static newLines(content, repeats = []) {
    const skip = repeats.map(SpokenTitle._plain).filter(Boolean);
    return String(content || '').split('\n')
      .filter((line) => !skip.includes(SpokenTitle._plain(SpokenTitle.withoutMailOpening(line))))
      .join('\n').trim();
  }

  static withoutMailHeading(content, title) {
    const subject = SpokenTitle._plain(title);
    return String(content || '').split('\n').filter((line) => {
      const rest = SpokenTitle.withoutMailOpening(line);
      return rest === line.trim() || (rest && SpokenTitle._plain(rest) !== subject);
    }).join('\n').trim();
  }

  static withoutMailOpening(line) {
    const text = String(line || '').trim();
    const opening = text.match(SpokenTitle.MAIL_OPENING);
    return opening ? text.slice(opening[0].length).trim() : text;
  }

  static nameOf(sender) {
    return String(sender || '').replace(/<[^>]*>/g, '').trim();
  }

  static sameName(left, right) {
    const name = SpokenTitle._plain(SpokenTitle.nameOf(left));
    return !!name && name === SpokenTitle._plain(SpokenTitle.nameOf(right));
  }

  static _saysNothing(title, sender, conversation) {
    const plain = SpokenTitle._plain(title);
    const names = [sender, SpokenTitle.nameOf(sender), conversation].map(SpokenTitle._plain).filter(Boolean);
    return names.includes(plain) || SpokenTitle._onlyArrived(title);
  }

  static _onlyArrived(title) {
    const where = SpokenTitle.WHERE.test(title);
    const words = title.replace(SpokenTitle.WHERE, '').toLowerCase().replace(/[.!:]/g, '').split(/\s+/).filter(Boolean);
    const counted = (word) => /^\d+$/.test(word);
    if (!words.length || !words.every((word) => SpokenTitle.ARRIVAL_WORDS.has(word) || counted(word))) return false;
    return where || words.some((word) => SpokenTitle.NEWS_WORDS.has(word) || counted(word));
  }

  static _subject(conversation, sender) {
    const subject = String(conversation || '').trim();
    if (!subject) return '';
    const names = [sender, SpokenTitle.nameOf(sender)].map(SpokenTitle._plain).filter(Boolean);
    return names.includes(SpokenTitle._plain(subject)) ? '' : SpokenTitle._clip(subject);
  }

  static _firstSentence(content, sender, repeats) {
    const skip = repeats.map(SpokenTitle._plain).filter(Boolean);
    const line = String(content || '').split('\n')
      .map((text) => SpokenTitle.withoutMailOpening(text))
      .find((text) => text && !skip.includes(SpokenTitle._plain(text)));
    if (!line) return '';
    const spoken = SpokenTitle._withoutSpeaker(line, sender);
    const sentence = (spoken.match(SpokenTitle.FIRST_SENTENCE) || [null, spoken])[1].trim();
    return SpokenTitle._clip(sentence);
  }

  static _withoutSpeaker(line, sender) {
    const name = SpokenTitle.nameOf(sender);
    const opening = `${name}:`;
    return name && line.toLowerCase().startsWith(opening.toLowerCase()) ? line.slice(opening.length).trim() || line : line;
  }

  static _clip(text) {
    return text.length > SpokenTitle.MAX ? `${text.slice(0, SpokenTitle.MAX - 3).trimEnd()}...` : text;
  }

  static _plain(text) {
    return String(text || '').trim().toLowerCase().replace(/\s+/g, ' ');
  }
}

module.exports = SpokenTitle;
