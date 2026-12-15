export default class DelegationWords {
  static WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  static MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  static WEEK_MS = 6 * 86400000;
  static CHANNELS = { SameThread: 'in their thread', Email: 'by email', Text: 'by text' };

  static clock(iso, now = Date.now()) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    const today = new Date(now);
    const time = `${date.getHours() % 12 || 12}:${String(date.getMinutes()).padStart(2, '0')} ${date.getHours() < 12 ? 'am' : 'pm'}`;
    if (date.toDateString() === today.toDateString()) return time;
    if (Math.abs(date.getTime() - today.getTime()) < DelegationWords.WEEK_MS) return `${DelegationWords.WEEKDAYS[date.getDay()]} ${time}`;
    return `${DelegationWords.MONTHS[date.getMonth()]} ${date.getDate()}, ${time}`;
  }

  static status(row, now = Date.now()) {
    if (row.state === 'Overdue') return `Overdue since ${DelegationWords.clock(row.checkBackAt, now)}`;
    if (row.state === 'Answered') {
      const late = row.repliedAt && row.repliedAt > row.checkBackAt;
      return `Answered at ${DelegationWords.clock(row.repliedAt, now)}${late ? `, after the ${DelegationWords.clock(row.checkBackAt, now)} check-back` : ''}`;
    }
    return `Back by ${DelegationWords.clock(row.checkBackAt, now)}`;
  }

  static howAsked(row) {
    if (row.handoffBlocked) return 'Not sent, watching for their reply';
    if (row.mode === 'ReachOut') return `Asked for you ${DelegationWords.CHANNELS[row.channel] || ''}`.trim();
    return 'You asked them yourself';
  }

  static duration(minutes) {
    if (minutes < 60) return `${minutes} min`;
    if (minutes < 1440) return minutes === 60 ? '1 hour' : `${+(minutes / 60).toFixed(1)} hours`;
    return minutes === 1440 ? '1 day' : `${+(minutes / 1440).toFixed(1)} days`;
  }
}
