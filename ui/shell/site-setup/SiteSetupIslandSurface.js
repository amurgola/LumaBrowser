export default class SiteSetupIslandSurface {
  static PILL_WIDTH = 344;
  static CARD_WIDTH = 444;
  static PLAN_CHROME = 150;
  static PLAN_BODY_MIN = 80;
  static PLAN_BODY_MAX = 460;
  static DEFAULT_ROOM = 700;

  static PAD_TOP = 10;
  static PAD_BOTTOM = 16;
  static PILL_HEIGHT = 44;
  static PILL_VIEW_HEIGHT = SiteSetupIslandSurface.PAD_TOP + SiteSetupIslandSurface.PILL_HEIGHT + SiteSetupIslandSurface.PAD_BOTTOM;

  static build(state, expanded, room = SiteSetupIslandSurface.DEFAULT_ROOM) {
    switch (state.phase) {
      case 'running': return SiteSetupIslandSurface._running(state);
      case 'needs-user': return SiteSetupIslandSurface._needsUser(state);
      case 'done': return SiteSetupIslandSurface._done(state);
      case 'failed': return SiteSetupIslandSurface._failed(state);
      default: return expanded ? SiteSetupIslandSurface._plan(state, room) : SiteSetupIslandSurface._pill(state);
    }
  }

  static _pill(state) {
    const surface = {
      kind: 'setupPill', key: 'setup:pill', action: 'setup-open', label: String(state.label || ''), detail: String(state.source || ''),
      icons: [{ key: 'dismiss', action: 'setup-dismiss', name: 'Dismiss' }],
    };
    return SiteSetupIslandSurface._sized(surface, SiteSetupIslandSurface.PILL_WIDTH, SiteSetupIslandSurface.PILL_VIEW_HEIGHT);
  }

  static _plan(state, room) {
    const bodyMax = Math.max(SiteSetupIslandSurface.PLAN_BODY_MIN, Math.min(SiteSetupIslandSurface.PLAN_BODY_MAX, room - SiteSetupIslandSurface.PLAN_CHROME));
    const plan = state.plan || {};
    const steps = (plan.steps || []).map((text, index) => ({ key: `step-${index}`, text: String(text) }));
    const parts = []
      .concat(plan.summary ? [SiteSetupIslandSurface._part('summary', 'p', plan.summary)] : [])
      .concat(steps.length ? [{ key: 'steps', kind: 'steps', steps }] : [])
      .concat((plan.warnings || []).map((text, index) => SiteSetupIslandSurface._part(`warning-${index}`, 'warning', text)))
      .concat(state.model ? [SiteSetupIslandSurface._part('model', 'p', SiteSetupIslandSurface._modelLine(state.model))] : []);
    const surface = SiteSetupIslandSurface._card('setup:plan', {
      role: 'dialog', ariaLabel: 'Setup steps', label: String(state.label || ''), source: String(state.source || ''),
      bodyStyle: `max-height: ${bodyMax}px`, parts,
      buttons: [
        SiteSetupIslandSurface._button('setup-start', 'Start', true),
        SiteSetupIslandSurface._button('setup-collapse', 'Not now'),
        SiteSetupIslandSurface._button('setup-dismiss', "Don't offer here"),
      ],
    });
    return SiteSetupIslandSurface._sized(surface, SiteSetupIslandSurface.CARD_WIDTH, 320, bodyMax + SiteSetupIslandSurface.PLAN_CHROME);
  }

  static _modelLine(model) {
    return model.remote
      ? `Carried out by ${model.label}, which runs outside this computer: what it reads on the page is sent to it.`
      : `Carried out by ${model.label} on this computer.`;
  }

  static _running(state) {
    const surface = {
      kind: 'setupRunning', key: 'setup:running', label: String(state.label || ''), detail: String(state.activity || 'Working'),
      icons: [{ key: 'stop', action: 'setup-stop', name: 'Stop' }],
    };
    return SiteSetupIslandSurface._sized(surface, SiteSetupIslandSurface.PILL_WIDTH, SiteSetupIslandSurface.PILL_VIEW_HEIGHT);
  }

  static _needsUser(state) {
    const input = state.input || null;
    const parts = (state.message ? [SiteSetupIslandSurface._part('message', 'warning', state.message)] : [])
      .concat([SiteSetupIslandSurface._part('question', 'p', state.question || '')]);
    const surface = SiteSetupIslandSurface._card('setup:ask', {
      cardCls: 'bd-setup-asking', role: 'alert', label: 'Your turn', parts,
      hasInput: !!input, inputLabel: input ? String(input.label || '') : '', placeholder: input ? String(input.placeholder || '') : '',
      buttons: [SiteSetupIslandSurface._button('setup-continue', "I'm there, continue", true), SiteSetupIslandSurface._button('setup-stop', 'Exit')],
    });
    return { ...SiteSetupIslandSurface._sized(surface, SiteSetupIslandSurface.CARD_WIDTH, input ? 210 : 150, 380), focusable: !!input };
  }

  static _done(state) {
    const surface = SiteSetupIslandSurface._card('setup:done', {
      role: 'status', label: String(state.label || ''), parts: [SiteSetupIslandSurface._part('message', 'p', state.message || 'Done.')],
      buttons: [SiteSetupIslandSurface._button('setup-close', 'Close')],
    });
    return SiteSetupIslandSurface._sized(surface, SiteSetupIslandSurface.CARD_WIDTH, 140, 320);
  }

  static _failed(state) {
    const surface = SiteSetupIslandSurface._card('setup:failed', {
      cardCls: 'bd-setup-failed', role: 'alert', label: 'The setup did not finish',
      parts: [SiteSetupIslandSurface._part('message', 'p', state.message || '')],
      buttons: [SiteSetupIslandSurface._button('setup-retry', 'Try again', true), SiteSetupIslandSurface._button('setup-close', 'Close')],
    });
    return SiteSetupIslandSurface._sized(surface, SiteSetupIslandSurface.CARD_WIDTH, 150, 320);
  }

  static _card(key, fields) {
    return {
      kind: 'setupCard', key, cardCls: '', role: 'status', ariaLabel: null, label: '', source: '', bodyStyle: null, parts: [],
      hasInput: false, inputLabel: '', placeholder: '', draft: '', submitAction: 'setup-submit', buttons: [], ...fields,
    };
  }

  static _part(key, kind, text) {
    return { key, kind, text: String(text) };
  }

  static _button(action, label, primary = false) {
    return { key: action, action, label, primary };
  }

  static _sized(surface, width, estHeight, maxHeight = estHeight) {
    return { surface, width, estHeight, maxHeight, focusable: false };
  }
}
