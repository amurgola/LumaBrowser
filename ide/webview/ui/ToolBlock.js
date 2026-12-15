import PageIcons from './PageIcons.js';

export default class ToolBlock {
  static MAX_OUTPUT_LINES = 400;
  static LIVE_OUTPUT_LINES = 12;
  static DONE_OUTPUT_LINES = 60;
  static DIFF_LINES = 24;
  static SPINNER = '<span class="spin"></span>';

  constructor({ transcript, grammar, tool, params }) {
    this._transcript = transcript;
    this._grammar = grammar;
    this.tool = tool;
    this.params = params;
    this.path = grammar.toolPath(tool, params);
    this.done = false;
    this.decision = null;
    this.startedAt = Date.now();
    this._output = [];
    this._outputTail = '';
    this._row = transcript.push(this._newRow());
    this._showDiff();
  }

  appendOutput(chunk) {
    const parts = (this._outputTail + String(chunk || '')).split(/\r?\n/);
    this._outputTail = parts.pop();
    for (const p of parts) this._output.push(p);
    if (this._output.length > ToolBlock.MAX_OUTPUT_LINES) this._output.splice(0, this._output.length - ToolBlock.MAX_OUTPUT_LINES);
    this._paintOutput();
  }

  finish({ success, error, summary }) {
    this.done = true;
    const failed = success === false;
    const denied = this.decision === 'reject';
    this._paintOutcome(failed, denied);
    this._row.summary = this._summaryText({ failed, denied, error, summary });
    if (this._outputTail) { this._output.push(this._outputTail); this._outputTail = ''; }
    this._paintOutput();
    if (!denied && !failed && this.path && this._grammar.MUTATING_FILE_TOOLS.indexOf(this.tool) !== -1) this._addDiffButton();
    this._transcript.autoscroll();
  }

  _newRow() {
    const verb = this.tool === 'run_command' ? '$' : (this._grammar.toolStyle(this.tool).verb || this.tool.replace(/_/g, ' '));
    return {
      kind: this.path ? 'toolFile' : 'tool',
      phase: 'run',
      glyph: ToolBlock.SPINNER,
      verb,
      detail: String(this._grammar.toolDetail(this.tool, this.params) || ''),
      path: this.path || '',
      summary: '',
      actions: [],
      hasBody: false,
      diff: false,
      moreBefore: '',
      diffLines: [],
      output: '',
      moreAfter: '',
    };
  }

  _paintOutput() {
    const lines = this._outputTail ? [...this._output, this._outputTail] : this._output;
    if (!lines.length) return;
    const shown = lines.slice(-(this.done ? ToolBlock.DONE_OUTPUT_LINES : ToolBlock.LIVE_OUTPUT_LINES));
    this._row.hasBody = true;
    this._row.output = shown.join('\n');
    this._row.moreBefore = lines.length > shown.length ? '… ' + (lines.length - shown.length) + ' earlier lines' : '';
    this._scrollBodyToEnd();
    this._transcript.autoscroll();
  }

  _scrollBodyToEnd() {
    const node = this._transcript.elementOf(this._row);
    const body = node && node.querySelector('.body');
    if (body) body.scrollTop = body.scrollHeight;
  }

  _showDiff() {
    const p = this.params || {};
    if (this.tool !== 'edit_file' || !Array.isArray(p.edits) || this.decision === 'reject') return;
    const lines = ToolBlock._diffLines(p.edits);
    if (!lines.length) return;
    this._row.hasBody = true;
    this._row.diff = true;
    this._row.diffLines = lines.slice(0, ToolBlock.DIFF_LINES);
    this._row.moreAfter = lines.length > ToolBlock.DIFF_LINES ? '… ' + (lines.length - ToolBlock.DIFF_LINES) + ' more lines' : '';
  }

  static _diffLines(edits) {
    const lines = [];
    for (const e of edits) {
      if (!e) continue;
      for (const l of String(e.oldText || '').split('\n')) lines.push({ key: lines.length, cls: 'del', text: '- ' + l });
      for (const l of String(e.newText || '').split('\n')) lines.push({ key: lines.length, cls: 'add', text: '+ ' + l });
    }
    return lines;
  }

  _paintOutcome(failed, denied) {
    this._row.phase = 'done ' + (denied ? 'denied' : failed ? 'err' : 'ok');
    this._row.glyph = denied || failed ? PageIcons.ICONS.fail : PageIcons.ICONS.ok;
  }

  _summaryText({ failed, denied, error, summary }) {
    const g = this._grammar;
    const tail = [];
    if (denied) tail.push('denied');
    else if (this.decision === 'run') tail.push('allowed for this run');
    const sum = g.trimSummary(this.tool, this.params, summary);
    if (sum) tail.push(g.short(sum, 90));
    if (failed && error) tail.push(g.short(error, 140));
    if (this.tool === 'run_command') tail.push(((Date.now() - this.startedAt) / 1000).toFixed(1) + 's');
    return tail.length ? '· ' + tail.join(' · ') : '';
  }

  _addDiffButton() {
    this._row.actions = [{ key: 'diff', label: 'diff', title: 'Compare with the file before this edit', message: 'showDiff', path: this.path }];
  }
}
