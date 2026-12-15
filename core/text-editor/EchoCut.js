const MIN_ECHO_CHARACTERS = 4;

class EchoCut {
  static both(body, before, after) {
    return EchoCut.leading(EchoCut.trailing(body, after), before);
  }

  static trailing(text, after) {
    const next = String(after).trimStart();
    for (let length = Math.min(text.length, next.length); length >= MIN_ECHO_CHARACTERS; length -= 1) {
      const endsAWord = length === next.length || /[\s.,;:!?)]/.test(next[length]) || /[.,;:!?]/.test(next[length - 1]);
      if (endsAWord && text.endsWith(next.slice(0, length)) && /(^|\s)$/.test(text.slice(0, -length))) {
        return text.slice(0, -length).trim();
      }
    }
    return text;
  }

  static leading(text, before) {
    const previous = String(before).trimEnd();
    for (let length = Math.min(text.length, previous.length); length >= MIN_ECHO_CHARACTERS; length -= 1) {
      const startsAWord = length === previous.length || /\s/.test(previous[previous.length - length - 1]);
      if (startsAWord && text.startsWith(previous.slice(-length)) && /^(\s|$)/.test(text.slice(length))) {
        return text.slice(length).trim();
      }
    }
    return text;
  }
}

module.exports = EchoCut;
