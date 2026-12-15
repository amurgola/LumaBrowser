const Judgement = require('./Judgement');
const JudgementKind = require('./JudgementKind');
const ModelText = require('../../ModelText');

class RankBacklogJudgement extends Judgement {
  static REASON_MAX = 120;
  static TITLE_MAX = 120;

  static SYSTEM = [
    'You order a person\'s open work tasks so the one most worth doing next comes first.',
    'Weigh, together: a task tied to an open problem; a hand-off that came back; how soon it is due; who is waiting on it',
    '(isPriority marks someone who matters more than most); the order of their contexts (contextRank 0 is the highest);',
    'how long it has sat. Never put a task whose fits is false (too long for the time before their next commitment)',
    'ahead of one that fits. A higher context does not beat a more urgent task in a lower one.',
    'For every task write one short reason in plain words, built only from its facts, for example',
    '"Due tomorrow, <context>, <person> is waiting on it". No counts, no exclamation marks.',
    'Answer with JSON only: {"order": ["taskId", ...], "reasons": {"taskId": "reason"}} with every taskId once.',
  ].join(' ');

  get kind() {
    return JudgementKind.RANK_BACKLOG;
  }

  messages(input) {
    const tasks = (input.entries || []).map(({ task, facts }) => ({
      taskId: task.id,
      title: ModelText.clip(task.title, RankBacklogJudgement.TITLE_MAX),
      context: facts.contextName || null,
      contextRank: facts.contextRank,
      dueInDays: facts.dueInDays,
      waiting: facts.waiting,
      handOff: facts.handOff,
      incident: facts.incident,
      ageDays: facts.ageDays,
      estimateMinutes: facts.estimateMinutes,
      minutesFree: facts.minutesFree,
      fits: facts.fits,
      rulesReason: facts.reason,
    }));
    return [
      { role: 'system', content: RankBacklogJudgement.SYSTEM },
      { role: 'user', content: JSON.stringify({ now: input.at, tasks }) },
    ];
  }

  parse(text, input) {
    const answer = ModelText.json(text);
    if (!answer || !Array.isArray(answer.order) || !answer.reasons || typeof answer.reasons !== 'object') return null;
    const known = new Set((input.entries || []).map(({ task }) => task.id));
    const order = [...new Set(answer.order.map(String))].filter((taskId) => known.has(taskId));
    const reasons = {};
    for (const [taskId, line] of Object.entries(answer.reasons)) {
      if (known.has(taskId) && typeof line === 'string' && line.trim()) reasons[taskId] = ModelText.clip(line, RankBacklogJudgement.REASON_MAX);
    }
    return { order, reasons };
  }

  fallback(input) {
    const entries = [...(input.entries || [])].sort((a, b) => (b.facts.score - a.facts.score)
      || ((b.facts.ageDays || 0) - (a.facts.ageDays || 0))
      || String(a.task.id).localeCompare(String(b.task.id)));
    const reasons = {};
    for (const { task, facts } of entries) reasons[task.id] = facts.reason;
    return { order: entries.map(({ task }) => task.id), reasons };
  }
}

module.exports = RankBacklogJudgement;
