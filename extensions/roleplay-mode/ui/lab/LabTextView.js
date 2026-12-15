import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';

export default class LabTextView {
  static MARKUP = '<div class="rpl-text-turns" res="turns" res-use="labTextTurn" res-container></div>'
    + '<section class="rpl-text-scores" res-display="scored"><div class="rpl-console-title">Scores</div>'
    + '<ul res="scoreLines" res-use="labScoreLine" res-use-by="kind" res-container></ul>'
    + '<ul class="rpl-text-checks" res="checks" res-use="labCheck" res-container></ul>'
    + '<ul res="voicePairs" res-use="labScoreLine" res-display="voicePairs.length" res-container></ul></section>';

  static TURN = '<article class="rpl-text-turn"><div class="rpl-text-user"><strong res-prop="turnText"></strong> '
    + '<span res-prop="user"></span></div><div class="rpl-text-asst" res-prop="assistant"></div></article>';

  static LINE = '<li res-prop="text"></li>';

  static JUDGE_LINE = '<li><span res-prop="text"></span> <em res-display="notes" res-prop="notes"></em></li>';

  static REPORT_LINE = '<li>Report: <code res-prop="text"></code></li>';

  static CHECK = '<li res-style="ok ? \'ok\' : \'bad\'"><span res-prop="text"></span> '
    + '<span class="rpl-check-detail" res-display="detailText" res-prop="detailText"></span></li>';

  constructor() {
    this._host = null;
    this._view = new ResonantView({
      markup: LabTextView.MARKUP,
      templates: {
        labTextTurn: LabTextView.TURN,
        labScoreLine: LabTextView.LINE,
        'labScoreLine:judge': LabTextView.JUDGE_LINE,
        'labScoreLine:report': LabTextView.REPORT_LINE,
        labCheck: LabTextView.CHECK,
      },
      state: { turns: [], scored: false, scoreLines: [], checks: [], voicePairs: [] },
    });
  }

  mount(host) {
    this._host = host;
    this._view.mount(host);
    return this;
  }

  clear() {
    this._view.set({ turns: [], scored: false, scoreLines: [], checks: [], voicePairs: [] });
  }

  addTurn(payload) {
    const turns = this._view.state.turns;
    turns.push({ key: 'turn' + turns.length, turnText: 'Turn ' + Number(payload.turn), user: payload.user || '', assistant: payload.assistant || '' });
    this._view.flush();
    const cards = this._host.querySelectorAll('.rpl-text-turn');
    const card = cards[cards.length - 1];
    if (card && typeof card.scrollIntoView === 'function') card.scrollIntoView({ block: 'nearest' });
  }

  showResult(result) {
    const probe = result.probe || { checks: [], passed: 0, total: 0, score: 0 };
    const cast = result.cast || {};
    const pairs = cast.voice && Array.isArray(cast.voice.pairs) ? cast.voice.pairs : [];
    this._view.set({
      scored: true,
      scoreLines: LabTextView._scoreLines(result, probe),
      checks: (probe.checks || []).concat(cast.checks || []).map((check, index) => LabTextView._checkRow(check, index)),
      voicePairs: pairs.map((pair, index) => ({
        key: 'pair' + index,
        text: pair.a + ' / ' + pair.b + ': voice overlap ' + pair.voice + ', dialogue overlap ' + pair.dialogue,
      })),
    });
  }

  settled() {
    return this._view.settled();
  }

  static _scoreLines(result, probe) {
    const lines = [{ key: 'consistency', kind: 'plain', text: 'Consistency: ' + probe.passed + ' of ' + probe.total + ' checks' }];
    const prose = result.prose || {};
    if (prose.words) {
      lines.push({ key: 'prose', kind: 'plain', text: 'Slop per hundred words: ' + prose.perHundred + ' · in length band: ' + prose.inBand
        + ' · speaker tags: ' + prose.tagged + ' · handoffs: ' + prose.handoff
        + ' · words min/avg/max: ' + prose.words.min + '/' + prose.words.avg + '/' + prose.words.max });
    }
    const judge = result.judge && result.judge.scores
      ? Object.entries(result.judge.scores).map(([name, score]) => name + ' ' + score).join(', ') : '';
    if (judge) lines.push({ key: 'judge', kind: 'judge', text: 'Judge: ' + judge, notes: result.judge.notes || '' });
    if (result.outDir) lines.push({ key: 'report', kind: 'report', text: result.outDir });
    return lines;
  }

  static _checkRow(check, index) {
    return {
      key: 'check' + index,
      ok: !!check.ok,
      text: (check.ok ? '✓' : '✗') + ' ' + check.label,
      detailText: check.detail ? '(' + check.detail + ')' : '',
    };
  }
}
