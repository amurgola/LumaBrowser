import PageIcons from './PageIcons.js';
import ToolBlock from './ToolBlock.js';

export default class AgentBlock {
  constructor(transcript, grammar, name) {
    this._grammar = grammar;
    this.done = false;
    this.chars = 0;
    this.tools = 0;
    this.startedAt = Date.now();
    this._row = transcript.push({ kind: 'agent', phase: 'run', glyph: ToolBlock.SPINNER, detail: name || 'agent', summary: '' });
  }

  paint() {
    const bits = [];
    if (this.tools) bits.push(this.tools + ' tool' + (this.tools === 1 ? '' : 's'));
    if (this.chars) bits.push(this._grammar.fmtTokens(this.chars) + ' chars');
    this._row.summary = bits.length ? '· ' + bits.join(' · ') : '';
  }

  finish(error) {
    this.done = true;
    this._row.phase = 'done ' + (error ? 'err' : 'ok');
    this._row.glyph = error ? PageIcons.ICONS.fail : PageIcons.ICONS.ok;
    if (error) this._row.summary = '· ' + this._grammar.short(error, 80);
    else this.paint();
  }
}
