class TimeWords {
  static NUMBERS = {
    a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11,
    twelve: 12, fifteen: 15, twenty: 20, 'twenty-five': 25, thirty: 30, forty: 40, 'forty-five': 45, fifty: 50, sixty: 60,
    ninety: 90, couple: 2, few: 3,
  };

  static UNITS = { minute: 1, min: 1, hour: 60, hr: 60, day: 24 * 60 };

  static NUMBER_PATTERN = '(\\d+(?:\\.\\d+)?|twenty-five|forty-five|[a-z]+)';
  static UNIT_PATTERN = '(minutes?|mins?|hours?|hrs?|days?)\\b';

  static durationMinutes(text) {
    const source = TimeWords._normal(text);
    return TimeWords._halfHour(source) ?? TimeWords._andAHalf(source) ?? TimeWords._counted(source);
  }

  static clockTime(text) {
    const source = TimeWords._normal(text);
    if (/\bnoon\b/.test(source)) return '12:00';
    if (/\bmidnight\b/.test(source)) return '00:00';
    const pattern = /\b(?:(by|at|until|till)\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)?(?![\d:])/g;
    for (const [, preposition, hourText, minuteText, meridiem] of TimeWords._withoutDurations(source).matchAll(pattern)) {
      if (!meridiem && !minuteText && !preposition) continue;
      const clock = TimeWords._clock(Number(hourText), Number(minuteText || 0), meridiem ? meridiem.replace(/\./g, '') : '');
      if (clock) return clock;
    }
    return null;
  }

  static _halfHour(source) {
    return /\bhalf an? hour\b/.test(source) ? 30 : null;
  }

  static _andAHalf(source) {
    const trailing = new RegExp(`\\b${TimeWords.NUMBER_PATTERN}\\s+${TimeWords.UNIT_PATTERN}\\s+and a half\\b`).exec(source);
    if (trailing) return TimeWords._minutes(trailing[1], trailing[2], 0.5);
    const inner = new RegExp(`\\b${TimeWords.NUMBER_PATTERN}\\s+and a half\\s+${TimeWords.UNIT_PATTERN}`).exec(source);
    return inner ? TimeWords._minutes(inner[1], inner[2], 0.5) : null;
  }

  static _counted(source) {
    const pattern = new RegExp(`\\b${TimeWords.NUMBER_PATTERN}\\s*(?:of\\s+)?${TimeWords.UNIT_PATTERN}`, 'g');
    for (const match of source.matchAll(pattern)) {
      const minutes = TimeWords._minutes(match[1], match[2], 0);
      if (minutes != null) return minutes;
    }
    return null;
  }

  static _minutes(numberText, unitText, extra) {
    const count = TimeWords._number(numberText);
    if (count == null) return null;
    const unit = Object.keys(TimeWords.UNITS).find((name) => unitText.startsWith(name));
    return Math.round((count + extra) * TimeWords.UNITS[unit]);
  }

  static _number(text) {
    if (/^\d+(?:\.\d+)?$/.test(text)) return Number(text);
    return Object.prototype.hasOwnProperty.call(TimeWords.NUMBERS, text) ? TimeWords.NUMBERS[text] : null;
  }

  static _clock(hour, minute, meridiem) {
    if (minute > 59) return null;
    let hours = hour;
    if (meridiem) {
      if (hour < 1 || hour > 12) return null;
      hours = (hour % 12) + (meridiem === 'pm' ? 12 : 0);
    } else if (hour > 23) {
      return null;
    }
    return `${String(hours).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  }

  static _withoutDurations(source) {
    return source.replace(new RegExp(`\\b${TimeWords.NUMBER_PATTERN}\\s*(?:of\\s+)?${TimeWords.UNIT_PATTERN}`, 'g'), ' ');
  }

  static _normal(text) {
    return String(text || '').toLowerCase().replace(/\s+/g, ' ');
  }
}

module.exports = TimeWords;
