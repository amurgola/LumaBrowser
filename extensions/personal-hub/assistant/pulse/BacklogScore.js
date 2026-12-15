const Severity = require('../models/Severity');

class BacklogScore {
  static WEIGHTS = {
    incident: 50, incidentPerSeverityStep: 4, answered: 30, overdueHandOff: 35,
    overdue: 45, dueToday: 38, dueTomorrow: 30, dueSoon: 20, dueThisWeek: 10,
    priorityWaiting: 25, someoneWaiting: 12, context: 20, ageMax: 10, ageFullDays: 30, tooLong: -200,
  };
  static SOON_DAYS = 3;
  static WEEK_DAYS = 7;
  static SHORT_GAP_MINUTES = 90;
  static REASON_PARTS = 3;
  static OPEN_ON_BOARD = 'open on the board';

  static of(facts) {
    return { score: BacklogScore._score(facts), reason: BacklogScore._reason(facts) };
  }

  static tooLong(facts) {
    return facts.minutesFree !== null && facts.minutesFree !== undefined
      && facts.estimateMinutes !== null && facts.estimateMinutes !== undefined
      && facts.estimateMinutes > facts.minutesFree;
  }

  static _score(facts) {
    const weights = BacklogScore.WEIGHTS;
    let score = BacklogScore._incidentScore(facts.incident) + BacklogScore._handOffScore(facts.handOff) + BacklogScore._dueScore(facts.dueInDays);
    if (facts.waiting.some((person) => person.isPriority)) score += weights.priorityWaiting;
    else if (facts.waiting.length) score += weights.someoneWaiting;
    if (facts.contextRank !== null && facts.contextCount > 0) score += weights.context * ((facts.contextCount - facts.contextRank) / facts.contextCount);
    score += weights.ageMax * (Math.min(Math.max(facts.ageDays || 0, 0), weights.ageFullDays) / weights.ageFullDays);
    if (BacklogScore.tooLong(facts)) score += weights.tooLong;
    return Math.round(score * 100) / 100;
  }

  static _incidentScore(incident) {
    if (!incident) return 0;
    const steps = Severity.ALL.length - Severity.rank(incident.severity);
    return BacklogScore.WEIGHTS.incident + BacklogScore.WEIGHTS.incidentPerSeverityStep * Math.max(steps, 0);
  }

  static _handOffScore(handOff) {
    if (!handOff) return 0;
    return handOff.state === 'Overdue' ? BacklogScore.WEIGHTS.overdueHandOff : BacklogScore.WEIGHTS.answered;
  }

  static _dueScore(dueInDays) {
    const weights = BacklogScore.WEIGHTS;
    if (dueInDays === null || dueInDays === undefined) return 0;
    if (dueInDays < 0) return weights.overdue;
    if (dueInDays === 0) return weights.dueToday;
    if (dueInDays === 1) return weights.dueTomorrow;
    if (dueInDays <= BacklogScore.SOON_DAYS) return weights.dueSoon;
    return dueInDays <= BacklogScore.WEEK_DAYS ? weights.dueThisWeek : 0;
  }

  static _reason(facts) {
    const parts = [
      BacklogScore._incidentPart(facts.incident),
      BacklogScore._handOffPart(facts.handOff),
      BacklogScore._duePart(facts),
      facts.contextName || '',
      BacklogScore._waitingPart(facts.waiting),
      BacklogScore._fitPart(facts),
    ].filter(Boolean);
    if (parts.length < 2) parts.push(BacklogScore._agePart(facts.ageDays));
    const line = parts.filter(Boolean).slice(0, BacklogScore.REASON_PARTS).join(', ') || BacklogScore.OPEN_ON_BOARD;
    return line.charAt(0).toUpperCase() + line.slice(1);
  }

  static _incidentPart(incident) {
    if (!incident) return '';
    return incident.system ? `tied to the open ${incident.system} problem` : 'tied to an open problem';
  }

  static _handOffPart(handOff) {
    if (!handOff) return '';
    const who = handOff.name || 'the person you handed it to';
    return handOff.state === 'Overdue' ? `${who} has not answered` : `${who} answered, confirm it is done`;
  }

  static _duePart({ dueInDays, dueWeekday, dueDate }) {
    if (dueInDays === null || dueInDays === undefined) return '';
    if (dueInDays < 0) return 'overdue';
    if (dueInDays === 0) return 'due today';
    if (dueInDays === 1) return 'due tomorrow';
    if (dueInDays < BacklogScore.WEEK_DAYS && dueWeekday) return `due ${dueWeekday}`;
    return dueDate ? `due ${dueDate}` : '';
  }

  static _waitingPart(waiting) {
    const names = [...waiting].sort((a, b) => Number(b.isPriority) - Number(a.isPriority)).map((person) => person.name).filter(Boolean);
    if (!names.length) return '';
    if (names.length === 1) return `${names[0]} is waiting on it`;
    if (names.length === 2) return `${names[0]} and ${names[1]} are waiting on it`;
    return `${names[0]} and others are waiting on it`;
  }

  static _fitPart(facts) {
    const shortGap = facts.minutesFree !== null && facts.minutesFree !== undefined && facts.minutesFree <= BacklogScore.SHORT_GAP_MINUTES;
    if (!shortGap || facts.estimateMinutes === null || facts.estimateMinutes === undefined || BacklogScore.tooLong(facts)) return '';
    return facts.nextCommitmentClock ? `fits before ${facts.nextCommitmentClock}` : 'fits before your next commitment';
  }

  static _agePart(ageDays) {
    const days = Math.floor(ageDays || 0);
    if (days >= 2) return `on the board for ${days} days`;
    return days === 1 ? 'on the board since yesterday' : BacklogScore.OPEN_ON_BOARD;
  }
}

module.exports = BacklogScore;
