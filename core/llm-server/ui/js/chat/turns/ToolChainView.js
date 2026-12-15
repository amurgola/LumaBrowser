import ChatIcons from '../ChatIcons.js';
import TabPreviewCard from './TabPreviewCard.js';
import ToolCardText from './ToolCardText.js';
import ToolLabels from './ToolLabels.js';
import TurnData from './TurnData.js';

export default class ToolChainView {
  static DETAIL_MAX = 120;

  static REASON_MAX = 200;

  static KEPT_OPEN = ['create_scheduled_task'];

  static SPINNER = '<span class="cm-tc-spin"></span>';

  static MARKUP = '<div class="cm-chain" res-display="chainShown" '
    + 'res-style="(chainOpen ? \'open\' : \'\') + (chainRunning ? \' running\' : \'\')">'
    + '<button class="cm-chain-head" res-onclick="res.toggleChain"><span class="cm-chain-ic" res="chainIcon" res-html></span>'
    + `<span class="cm-chain-label" res="chainLabel"></span><span class="cm-chain-caret">${ChatIcons.chevron}</span></button>`
    + '<div class="cm-chain-body"><div class="cm-chain-steps" res="chainGroups" res-use="chainStep" res-use-by="kind" res-container></div>'
    + TabPreviewCard.MARKUP + '</div></div>';

  static STEP = '<div class="cm-toolcard" res-style="item.status + (item.viewPath ? \' cm-tc-view\' : \'\')" '
    + 'res-attr="{ title: item.viewPath ? \'View \' + item.viewPath : null }" res-onclick="res.viewFile">'
    + '<span class="cm-tc-node"></span><span class="cm-tc-ic" res-prop="iconHtml" res-html></span>'
    + '<span class="cm-tc-main"><b res-prop="label"></b><span class="cm-tc-det" res-display="item.detailShown" res-prop="detail"></span></span>'
    + '<span class="cm-tc-st" res-prop="statusHtml" res-html></span></div>';

  static WAIT = '<div class="cm-toolcard run cm-takeover"><span class="cm-tc-node"></span>'
    + `<span class="cm-tc-ic">${ToolChainView.SPINNER}</span>`
    + '<span class="cm-tc-main"><b res-prop="label"></b><span class="cm-tc-det" res-prop="detail"></span>'
    + '<span class="cm-takeover-actions" res-prop="buttons" res-use="chainAnswer"></span></span></div>';

  static ANSWER = '<button type="button" class="cm-takeover-btn" res-prop="label" res-style="item.primary ? \'primary\' : \'\'" '
    + 'res-onclick="res.answerWait" res-attr="{ disabled: item.disabled, \'data-approval\': item.kind === \'approval\' ? item.value : null, '
    + '\'data-takeover\': item.kind === \'takeover\' ? item.value : null }"></button>';

  static BATCH = '<div class="cm-chain-batch"><div class="cm-chain-batch-head" res-prop="label"></div>'
    + '<div class="cm-chain-batch-cards" res-prop="cards" res-use="chainStep" res-use-by="kind"></div></div>';

  static TEMPLATES = {
    chainStep: ToolChainView.STEP,
    'chainStep:approval': ToolChainView.WAIT,
    'chainStep:takeover': ToolChainView.WAIT,
    'chainStep:batch': ToolChainView.BATCH,
    chainAnswer: ToolChainView.ANSWER,
    ...TabPreviewCard.TEMPLATES,
  };

  constructor(ctx) {
    this._ctx = ctx;
    this._keys = new WeakMap();
    this._nextKey = 0;
  }

  model(m) {
    const tools = TurnData.tools(m);
    const streaming = m === this._ctx.state.streamMsg;
    const running = streaming || tools.some((x) => x.status === 'run');
    if (tools.length && running) m._chainOpen = true;
    else if (tools.length && !m._chainUserToggled) m._chainOpen = ToolChainView._keptOpen(tools);
    return {
      chainShown: tools.length > 0,
      chainOpen: !!m._chainOpen,
      chainRunning: running,
      chainIcon: ToolChainView._headIcon(tools, running),
      chainLabel: ToolChainView._headLabel(tools, running),
      chainGroups: this._groupRows(tools),
      ...this._ctx.tabPreview.model(m, streaming),
    };
  }

  signature(m) {
    const tools = TurnData.tools(m);
    const running = (m === this._ctx.state.streamMsg) || tools.some((x) => x.status === 'run');
    const pv = m._preview ? (m._preview.live ? 'L' : 'F') : '';
    const step = (t) => (t.tool || '') + ':' + (t.status || '') + (t._pending ? ':p' : '') + (t._batch ? ':b' + t._batch.size : '');
    return (running ? 'R' : 'S') + '|' + pv + '|' + tools.map(step).join(',');
  }

  follow(turn, m) {
    const signature = this.signature(m);
    if (turn.chainSignature === signature) return;
    turn.chainSignature = signature;
    if (!turn.state.chainRunning) return;
    const steps = turn.find('.cm-chain-steps');
    requestAnimationFrame(() => { try { steps.scrollTop = steps.scrollHeight; } catch (_) {} });
  }

  handlers(m, turn) {
    return {
      toggleChain: () => {
        m._chainOpen = !m._chainOpen;
        m._chainUserToggled = true;
        turn.set({ chainOpen: m._chainOpen });
      },
      answerWait: (answer) => this._answer(m, turn, answer),
      viewFile: (card) => { if (card && card.viewPath) this._ctx.panel.openWorkspaceFile(card.viewPath); },
      ...this._ctx.tabPreview.handlers(),
    };
  }

  static _keptOpen(tools) {
    return tools.some((tc) => tc.status === 'ok' && ToolChainView.KEPT_OPEN.includes(tc.tool));
  }

  static _headLabel(tools, running) {
    const errs = tools.filter((x) => x.status === 'err').length;
    if (!running) return 'Ran ' + tools.length + ' step' + (tools.length === 1 ? '' : 's') + (errs ? ' · ' + errs + ' failed' : '');
    const active = [...tools].reverse().find((x) => x.status === 'run');
    return active ? ToolLabels.stepLabel(active) : 'Working…';
  }

  static _headIcon(tools, running) {
    if (running) return ToolChainView.SPINNER;
    if (tools.some((x) => x.status === 'err')) return '<span class="cm-chain-bang">' + ChatIcons.alert + '</span>';
    return ChatIcons.check;
  }

  static _groups(tools) {
    const groups = [];
    for (const tc of tools) {
      const last = groups[groups.length - 1];
      const prev = last && last[last.length - 1];
      const joins = prev && prev._batch && tc._batch && prev._batch.size === tc._batch.size
        && tc._batch.index === prev._batch.index + 1 && last.length < tc._batch.size;
      if (joins) last.push(tc);
      else groups.push([tc]);
    }
    return groups;
  }

  _groupRows(tools) {
    return ToolChainView._groups(tools).map((group) => {
      if (group.length === 1) return this._stepRow(group[0], tools);
      const running = group.some((x) => x.status === 'run');
      return {
        key: this._keyOf(group[0]) + ':batch', kind: 'batch',
        label: running ? ToolLabels.batchLabel(group) : 'Ran ' + group.length + ' together',
        cards: group.map((tc) => this._stepRow(tc, tools)),
      };
    });
  }

  _stepRow(tc, tools) {
    const status = tc.status === 'ok' ? 'ok' : tc.status === 'err' ? 'err' : 'run';
    const base = { key: this._keyOf(tc), stepIndex: tools.indexOf(tc) };
    if (tc._approval && status === 'run') return { ...base, ...this._approvalRow(tc, base.stepIndex) };
    if (tc.tool === 'ask_user_takeover' && status === 'run') return { ...base, ...ToolChainView._takeoverRow(tc, base.stepIndex) };
    const detail = String(ToolCardText.detail(tc)).slice(0, ToolChainView.DETAIL_MAX);
    return {
      ...base,
      kind: 'step',
      status,
      iconHtml: ToolChainView._icon(tc.tool),
      label: tc._pending ? ToolLabels.stepLabel(tc) : ToolLabels.labelOf(tc.tool),
      detail,
      detailShown: !!detail || status === 'run',
      statusHtml: ToolChainView._status(status),
      viewPath: this._viewPath(tc, status) || '',
    };
  }

  _approvalRow(tc, stepIndex) {
    const scope = tc._approval.grantScope === 'chat' ? 'chat' : 'run';
    const runLabel = tc._approval.grants ? `Allow ${tc._approval.grants} for this ${scope}` : 'Allow for this run';
    return ToolChainView._waitRow('approval', 'Approve this?', tc._approval.detail || ToolLabels.labelOf(tc.tool), tc, stepIndex,
      [['once', 'Allow once', true], ['run', runLabel, false], ['reject', 'Decline', false]]);
  }

  static _takeoverRow(tc, stepIndex) {
    const reason = (tc.params && tc.params.reason) ? String(tc.params.reason) : 'The page needs you (a login or verification step).';
    return ToolChainView._waitRow('takeover', 'Needs you', reason, tc, stepIndex,
      [['continue', 'I did it, continue', true], ['skip', 'Skip this step', false]]);
  }

  static _waitRow(kind, label, detail, tc, stepIndex, buttons) {
    return {
      kind,
      label,
      detail: String(detail).slice(0, ToolChainView.REASON_MAX),
      buttons: buttons.map(([value, text, primary]) => ({ key: value, kind, value, label: text, primary, disabled: !!tc._answered, stepIndex })),
    };
  }

  async _answer(m, turn, answer) {
    const step = TurnData.tools(m)[answer.stepIndex];
    if (!step || step._answered) return;
    step._answered = true;
    turn.refresh();
    const api = this._ctx.api;
    try {
      if (answer.kind === 'approval') await api.approvalRespond(answer.value);
      else await api.takeoverRespond(answer.value);
    } catch (_) {}
  }

  _keyOf(tc) {
    if (!this._keys.has(tc)) this._keys.set(tc, 'step' + (this._nextKey++));
    return this._keys.get(tc);
  }

  static _status(status) {
    if (status === 'ok') return ChatIcons.check;
    if (status === 'err') return '<span class="cm-tc-st-word">Failed</span>' + ChatIcons.alert;
    return ToolChainView.SPINNER;
  }

  static _icon(tool) {
    if (tool === 'generate_image' || tool === 'edit_image') return ChatIcons.image;
    if (tool === 'create_artifact' || tool === 'edit_artifact' || tool === 'create_live_artifact') return ChatIcons.doc;
    return ChatIcons.tools;
  }

  _viewPath(tc, status) {
    if (status === 'run') return null;
    const api = this._ctx.api;
    const vm = api.chat && api.chat.readWorkspaceFile ? ToolCardText.meta(tc) : null;
    if (vm && vm.path) return vm.path;
    if (vm || !this._ctx.codeEditorDocked()) return null;
    const isFileTool = /^(read|write|edit)_file$/.test(tc.tool || '');
    return isFileTool && tc.params && typeof tc.params.path === 'string' ? tc.params.path : null;
  }
}
