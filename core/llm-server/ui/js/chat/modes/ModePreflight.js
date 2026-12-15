import ResonantView from '../../resonant/ResonantView.js';

export default class ModePreflight {
  static LLM_MISSING = 'No language model is configured. Set one up in the Setup tab first.';

  static IMAGE_MISSING = 'No image model is configured. Set one up in Setup → Image, or connect to a host sharing one.';

  static HOST = '<div class="cm-modal-back" res-onclick="res.backdrop"></div>';

  static MARKUP = '<div class="cm-modal"><div class="cm-modal-title" res="blockTitle"></div>'
    + '<ul class="cm-preflight-list" res="missing" res-use="preflightItem" res-container></ul>'
    + '<div class="cm-modal-actions">'
    + '<button class="cm-modal-btn" data-act="cancel" res-onclick="res.close">Close</button>'
    + '<button class="cm-modal-btn primary" data-act="setup" res-onclick="res.setup">Open Setup</button>'
    + '</div></div>';

  static ITEM = '<li res-prop="message"></li>';

  constructor(ctx) {
    this._ctx = ctx;
  }

  async run(reqs) {
    const missing = [];
    for (const r of (reqs || [])) {
      if (r === 'llm' && !(await this._llmReady())) missing.push({ requirement: 'llm', message: ModePreflight.LLM_MISSING });
      else if (r === 'image' && !(await this._imageReady())) missing.push({ requirement: 'image', message: ModePreflight.IMAGE_MISSING });
    }
    return { ok: missing.length === 0, missing };
  }

  showBlock(def, missing) {
    const parent = this._ctx.root || document.body;
    parent.insertAdjacentHTML('beforeend', ModePreflight.HOST);
    const back = parent.lastElementChild;
    const close = () => back.remove();
    new ResonantView({
      markup: ModePreflight.MARKUP,
      templates: { preflightItem: ModePreflight.ITEM },
      state: {
        blockTitle: (def.label || def.id) + ' needs setup',
        missing: (missing || []).map((m, index) => ({ key: m.requirement || String(index), message: m.message })),
      },
      handlers: {
        backdrop: (item, e) => { if (e.target === back) close(); },
        close,
        setup: () => { close(); this._ctx.switchToSetup(); },
      },
    }).mount(back).flush();
  }

  async _llmReady() {
    const api = this._ctx.api;
    try {
      const def = await api.getDefaults();
      if (def && def.runtimeId && def.modelPath) return true;
      const lm = await api.listModels();
      return !!(lm && lm.success && lm.models && lm.models.length);
    } catch (_) {
      return false;
    }
  }

  async _imageReady() {
    const api = this._ctx.api;
    try {
      if (api.image.isRoleReady) return !!(await api.image.isRoleReady('image-generate'));
      const en = await api.image.getEnabled();
      const d = await api.image.getDefaults();
      return !!(en && d && d.runtimeId && d.modelId);
    } catch (_) {
      return false;
    }
  }
}
