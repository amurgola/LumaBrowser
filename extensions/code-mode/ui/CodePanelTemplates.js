export default class CodePanelTemplates {
  static STATUS_LABEL = { drafting: 'Building', installing: 'Installing', installed: 'Installed', error: 'Needs fixing', editing: 'Editing' };

  static BATCH_LABEL = { queued: 'Queued', running: 'Running…', done: 'Done', error: 'Failed' };

  static INSTRUCTION_CHARS = 60;

  static MARKUP = '<div class="cm-code-panel" data-cm-overlay res-attr="{ hidden: !open, style: offset }">'
    + '<div class="cm-code-head">'
    + '<span class="cm-code-name" res="name"></span>'
    + '<span class="cm-code-status" res="statusLabel" res-style="statusClass"></span>'
    + '</div>'
    + '<div class="cm-code-list" res="rows" res-use="codeRow" res-container></div>'
    + '<div class="cm-code-foot" res-display="installedId">Activated as <code res="installedId"></code>, live now.</div>'
    + '</div>';

  static ROW = '<div class="cm-code-file">'
    + '<span class="cm-code-dot" res-style="dot" res-attr="{ title: dotTitle }"></span>'
    + '<span class="cm-code-fname" res-prop="label"></span>'
    + '</div>';

  static TEMPLATES = { codeRow: CodePanelTemplates.ROW };

  static INITIAL_STATE = { open: false, offset: null, name: '', statusLabel: '', statusClass: '', rows: [], installedId: '' };

  static fileDot(file) {
    if (file.phase === 'writing') return { cls: 'writing', title: 'Writing…' };
    return file.ok ? { cls: 'ok', title: 'Valid' } : { cls: 'bad', title: 'Has problems' };
  }

  static laneDotClass(status) {
    if (status === 'running') return 'writing';
    if (status === 'error') return 'bad';
    return status === 'done' ? 'ok' : 'queued';
  }

  static batchState(lanes) {
    return {
      name: 'Parallel tasks',
      statusLabel: `${lanes.length} lanes`,
      statusClass: 'cm-drafting',
      rows: lanes.map((lane, index) => CodePanelTemplates._laneRow(lane, index)),
      installedId: '',
    };
  }

  static buildState(build) {
    const status = String(build.status || 'drafting');
    return {
      name: String(build.id || 'extension'),
      statusLabel: CodePanelTemplates.STATUS_LABEL[status] || status,
      statusClass: 'cm-' + status.replace(/[^\w-]/g, ''),
      rows: build.files.map((file) => CodePanelTemplates._fileRow(file)),
      installedId: build.installedId ? String(build.installedId) : '',
    };
  }

  static _laneRow(lane, index) {
    const summary = String(lane.instruction || '').slice(0, CodePanelTemplates.INSTRUCTION_CHARS);
    return {
      key: `lane:${index}`,
      dot: CodePanelTemplates.laneDotClass(lane.status),
      dotTitle: CodePanelTemplates.BATCH_LABEL[lane.status] || String(lane.status || ''),
      label: `${lane.kind}: ${summary}`,
    };
  }

  static _fileRow(file) {
    const dot = CodePanelTemplates.fileDot(file);
    return { key: `file:${file.path}`, dot: dot.cls, dotTitle: dot.title, label: String(file.path) };
  }
}
