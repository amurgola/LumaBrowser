import ChatIcons from '../ChatIcons.js';
import ComposerStrip from '../composer/ComposerStrip.js';
import ResonantView from '../../resonant/ResonantView.js';

export default class PlanPanel extends ComposerStrip {
  static ORDER = 20;
  static META_KEY = 'plan';
  static COMPLETED = 'completed';
  static IN_PROGRESS = 'in_progress';

  static STATE_WORDS = { completed: 'Done', in_progress: 'In progress' };

  static MARKUP = '<div class="cm-plan-head">'
    + '<button class="cm-plan-toggle" type="button" data-plan-toggle res-onclick="res.toggle" '
    + 'res-attr="{ \'aria-expanded\': planFolded ? \'false\' : \'true\', title: planFolded ? \'Show the steps\' : \'Hide the steps\' }">'
    + ChatIcons.chevron + '</button>'
    + '<span class="cm-plan-title">Plan</span>'
    + '<span class="cm-plan-count" res="planCount"></span>'
    + '<span class="cm-plan-now" res="planNow"></span>'
    + '<button class="cm-plan-clear" type="button" res-display="planCanClear" res-onclick="res.clear" '
    + 'res-attr="{ \'data-plan-clear\': planCanClear ? true : null, disabled: planWorking, title: planWorking ? \'Wait for the reply to finish\' : null }">Clear</button>'
    + '</div>'
    + '<div class="cm-plan-bar" role="progressbar" aria-valuemin="0" res-attr="{ \'aria-valuemax\': planTotal, \'aria-valuenow\': planDone }">'
    + '<div class="cm-plan-bar-fill" res-attr="{ style: \'width:\' + planPercent + \'%\' }"></div></div>'
    + '<ol class="cm-plan-steps" res-display="!planFolded" res="planSteps" res-use="planStep" res-container></ol>'
    + '<div class="cm-plan-why" res="planWhy" res-display="!planFolded && planWhy"></div>';

  static STEP = '<li class="cm-plan-step" res-style="kind">'
    + '<span class="cm-plan-mark" res-prop="mark" res-html></span>'
    + '<span class="cm-plan-text" res-prop="text"></span>'
    + '<span class="cm-plan-state" res-prop="word" res-display="word"></span>'
    + '</li>';

  constructor(ctx) {
    super(ctx, 'cm-plan-strip', PlanPanel.ORDER);
    this._plan = null;
    this._collapsed = false;
  }

  reset() {
    this._plan = null;
    this.unmount();
  }

  async refresh() {
    const { api, state } = this._ctx;
    const conversationId = state.activeId;
    const plan = await PlanPanel._stored(api, conversationId);
    if (state.activeId !== conversationId) return;
    this._plan = plan;
    this.paint();
  }

  onEvent(payload) {
    const p = payload || {};
    if (!p.conversationId || p.conversationId !== this._ctx.state.activeId) return;
    this._plan = p.plan || null;
    this.paint();
  }

  static steps(plan) {
    const list = plan && Array.isArray(plan.steps) ? plan.steps : [];
    return list.filter((step) => step && typeof step.text === 'string' && step.text);
  }

  static current(steps) {
    return steps.find((step) => step.status === PlanPanel.IN_PROGRESS)
      || steps.find((step) => step.status !== PlanPanel.COMPLETED)
      || null;
  }

  createView() {
    return new ResonantView({
      markup: PlanPanel.MARKUP,
      templates: { planStep: PlanPanel.STEP },
      state: {
        planFolded: false, planCount: '', planNow: '', planCanClear: false, planWorking: false,
        planTotal: 0, planDone: 0, planPercent: 0, planSteps: [], planWhy: '',
      },
      handlers: {
        toggle: () => this._toggle(),
        clear: () => this._clear().catch(() => {}),
      },
    });
  }

  viewState() {
    const steps = PlanPanel.steps(this._plan);
    const current = PlanPanel.current(steps);
    if (!current) return null;
    const done = steps.filter((step) => step.status === PlanPanel.COMPLETED).length;
    const explanation = typeof this._plan.explanation === 'string' ? this._plan.explanation.trim() : '';
    return {
      planFolded: this._collapsed,
      planCount: `${done} of ${steps.length} done`,
      planNow: this._collapsed ? current.text : '',
      planCanClear: PlanPanel._canWriteMeta(this._ctx.api),
      planWorking: this._working(),
      planTotal: steps.length,
      planDone: done,
      planPercent: Math.round((done / steps.length) * 100),
      planSteps: steps.map((step, index) => PlanPanel._stepRow(step, index)),
      planWhy: explanation,
    };
  }

  static _stepRow(step, index) {
    const isDone = step.status === PlanPanel.COMPLETED;
    return {
      key: `${index}:${step.text}`,
      text: step.text,
      kind: isDone ? 'is-done' : (step.status === PlanPanel.IN_PROGRESS ? 'is-current' : 'is-todo'),
      mark: isDone ? ChatIcons.check : '',
      word: PlanPanel.STATE_WORDS[step.status] || '',
    };
  }

  _toggle() {
    this._collapsed = !this._collapsed;
    this.paint();
  }

  _working() {
    const { state } = this._ctx;
    return !!(state.streaming && state.streamConvId && state.streamConvId === state.activeId);
  }

  async _clear() {
    const { api, state } = this._ctx;
    const conversationId = state.activeId;
    if (!conversationId || this._working() || !PlanPanel._canWriteMeta(api)) return;
    this._plan = null;
    this.paint();
    const reply = await api.conv.meta.get(conversationId);
    const data = { ...((reply && reply.meta && reply.meta.data) || {}) };
    if (!(PlanPanel.META_KEY in data)) return;
    delete data[PlanPanel.META_KEY];
    await api.conv.meta.set(conversationId, { data });
  }

  static _canWriteMeta(api) {
    const meta = api && api.conv && api.conv.meta;
    return !!(meta && typeof meta.get === 'function' && typeof meta.set === 'function');
  }

  static async _stored(api, conversationId) {
    const meta = api && api.conv && api.conv.meta;
    if (!conversationId || !meta || typeof meta.get !== 'function') return null;
    try {
      const reply = await meta.get(conversationId);
      const plan = reply && reply.meta && reply.meta.data && reply.meta.data[PlanPanel.META_KEY];
      return plan && PlanPanel.steps(plan).length ? plan : null;
    } catch (_) {
      return null;
    }
  }
}
