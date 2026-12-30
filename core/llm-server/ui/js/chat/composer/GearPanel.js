import GearTemplates from './GearTemplates.js';
import MemorySwitch from './MemorySwitch.js';
import PopoverFit from '../common/PopoverFit.js';
import ResonantView from '../../resonant/ResonantView.js';

export default class GearPanel {
  static MIN_PANEL = 350;

  static CLAUSE_SPLIT = new RegExp('\\.\\s|' + String.fromCharCode(0x2014));

  static CHOICES_TITLE = 'After each answer, offer three tappable reply choices. You can always type your own instead.';
  static BROWSER_TITLE = 'Show the page the agent is working on, live, inside its tool card. Off still lets it browse, you just don\'t watch.';

  static MARKUP = '<div class="cm-gear-pop" res="rows" res-use="gearRow" res-use-by="kind" res-container></div>';

  constructor(ctx) {
    this._ctx = ctx;
    this._onDocClick = (e) => this._docClick(e);
    this._onResize = () => this.fit();
    this._host = null;
    this._view = null;
    this._open = null;
  }

  toggle(btn) {
    const existing = !!(this._host && this._host.isConnected);
    this._ctx.popovers.closeAll();
    if (existing) { this.close(); return; }
    this.open(btn);
  }

  close() {
    if (this._host) this._host.remove();
    if (this._view) this._view.unmount();
    this._host = null;
    this._view = null;
    this._open = null;
    document.removeEventListener('click', this._onDocClick);
    window.removeEventListener('resize', this._onResize);
  }

  open(btn) {
    const composer = btn.closest('.cm-composer');
    if (!composer) return;
    this._ctx.tabs.close();
    this.close();
    this._open = { planLine: null, attaching: false, modeFailed: false };
    this._mount(composer);
    this._fillMode();
    this._fillMedia(this._slot('.cm-gear-media'));
    this._fillTools();
    this._loadPlanLine();
    this.fit();
    window.addEventListener('resize', this._onResize);
    setTimeout(() => document.addEventListener('click', this._onDocClick), 0);
  }

  fit() {
    const pop = this._ctx.root && this._ctx.root.querySelector('.cm-gear-pop');
    if (!pop) return;
    PopoverFit.fitShrinkingChild(pop, pop.querySelector('.cm-gear-tools'), this._ctx.root, GearPanel.MIN_PANEL);
  }

  showModelLabel() {
    this._redraw();
  }

  static planLine(st) {
    const plan = st && st.plan;
    if (!plan || (st.state !== 'ready' && st.state !== 'starting')) return null;
    const notes = Array.isArray(plan.notes) ? plan.notes : [];
    const decision = String(notes.find((n) => String(n).indexOf('Decision:') === 0) || '').replace(/^Decision:\s*/, '');
    const short = decision.split(GearPanel.CLAUSE_SPLIT)[0].replace(/\.$/, '').trim();
    if (!short) return null;
    const ctx = Number(plan.contextSize);
    return {
      text: (st.state === 'starting' ? 'Starting: ' : 'Running: ') + short + (ctx > 0 ? ' · ' + ctx.toLocaleString() + ' ctx' : ''),
      title: decision + '\nFull explanation: LLM tab > Setup > "How your model is running".',
    };
  }

  _mount(composer) {
    this._host = document.createElement('div');
    this._host.style.display = 'contents';
    composer.appendChild(this._host);
    this._view = new ResonantView({
      markup: GearPanel.MARKUP,
      templates: GearTemplates.TEMPLATES,
      state: { rows: this._rows() },
      handlers: {
        attach: () => this._attach(),
        openPicker: (_, event) => this._openPicker(event),
        check: (row) => this._check(row),
      },
    }).mount(this._host);
    this._view.flush();
  }

  _openPicker(event) {
    event.stopPropagation();
    const modelInfo = this._ctx.collaborators.modelInfo;
    if (modelInfo && modelInfo.takesPill()) { modelInfo.show(this._ctx.models.currentLabel()); return; }
    this._ctx.models.openPicker(event.currentTarget, true);
  }

  _redraw() {
    if (this._view) this._view.set({ rows: this._rows() }).flush();
  }

  _rows() {
    const keep = this._modeKeeps();
    const open = this._open || {};
    const rows = [];
    if (keep('attach') && this._ctx.api.pickChatAttachment) rows.push({ key: 'attach', kind: 'attach', busy: !!open.attaching });
    rows.push({ key: 'model-sec', kind: 'section', label: 'Model' });
    rows.push({ key: 'model', kind: 'model', label: this._ctx.models.currentLabel() });
    if (open.planLine) rows.push({ key: 'plan', kind: 'plan', ...open.planLine });
    if (keep('media')) rows.push({ key: 'media', kind: 'media' });
    if (this._hasModeGear() && !open.modeFailed) rows.push({ key: 'mode', kind: 'mode' });
    if (keep('choices') && this._choicesOffered()) rows.push(...this._choicesRows());
    if (keep('memory') && this._ctx.memory.available()) rows.push(...this._memoryRows());
    if (keep('browser') && this._browserOffered()) rows.push(...this._browserRows());
    if (keep('tools') && this._toolsOffered()) {
      rows.push({ key: 'tools-sec', kind: 'subsection', label: 'Tools', sub: 'for this chat' });
      rows.push({ key: 'tools', kind: 'tools' });
    }
    return rows;
  }

  _modeKeeps() {
    const def = this._ctx.state.activeModeDef;
    if (!def || typeof def.renderGear !== 'function') return () => true;
    const kept = Array.isArray(def.gearKeep) ? def.gearKeep : [];
    return (section) => kept.includes(section);
  }

  _hasModeGear() {
    const { state, modeCtx } = this._ctx;
    return !!(state.activeModeDef && typeof state.activeModeDef.renderGear === 'function' && modeCtx);
  }

  _choicesOffered() {
    const { api, state } = this._ctx;
    return !!(api.conv && api.conv.setChoices) && !(state.activeModeDef && state.activeModeDef.choices === false);
  }

  _choicesRows() {
    return [
      { key: 'choices-sec', kind: 'subsection', label: 'Replies', sub: 'for this chat' },
      { key: 'choices', kind: 'check', id: 'choices', label: 'Suggest reply choices', title: GearPanel.CHOICES_TITLE, classes: 'cm-gear-choices', on: this._ctx.state.choicesEnabled !== false },
    ];
  }

  _memoryRows() {
    return [
      { key: 'memory-sec', kind: 'subsection', label: 'Memory', sub: 'for this chat' },
      { key: 'memory', kind: 'check', id: 'memory', label: MemorySwitch.LABEL, title: MemorySwitch.TITLE, classes: 'cm-gear-memory', on: this._ctx.memory.on() },
    ];
  }

  _browserOffered() {
    const api = this._ctx.api;
    return !!(api.tabPreview && api.tabPreview.setEnabled);
  }

  _browserRows() {
    return [
      { key: 'browser-sec', kind: 'section', label: 'Browser' },
      { key: 'browser', kind: 'check', id: 'browser', label: 'Watch the browser tab live', title: GearPanel.BROWSER_TITLE, classes: '', on: this._ctx.state.tabPreviewEnabled !== false },
    ];
  }

  _toolsOffered() {
    const api = this._ctx.api;
    return !!(api.chat && api.chat.agentTools);
  }

  _slot(selector) {
    return this._host ? this._host.querySelector(selector) : null;
  }

  _fillMode() {
    const wrap = this._slot('.cm-gear-mode');
    if (!wrap) return;
    const { state, modeCtx } = this._ctx;
    try {
      state.activeModeDef.renderGear(wrap, modeCtx.forHooks(), this._modePanel());
    } catch (_) {
      this._open.modeFailed = true;
      this._redraw();
    }
  }

  _modePanel() {
    return {
      close: () => this.close(),
      fit: () => this.fit(),
      mediaModels: (holder, binding) => this._fillMedia(holder, binding),
    };
  }

  _fillMedia(holder, binding) {
    if (!holder) return Promise.resolve();
    return this._ctx.mediaModels.render(holder, binding).then(() => this.fit()).catch(() => {});
  }

  _fillTools() {
    const slot = this._slot('.cm-gear-tools');
    if (slot) this._ctx.gearTools.render(slot);
  }

  _loadPlanLine() {
    const api = this._ctx.api;
    if (!api.getServerStatus) return;
    const open = this._open;
    api.getServerStatus().then((st) => {
      if (this._open !== open) return;
      open.planLine = GearPanel.planLine(st);
      this._redraw();
    }).catch(() => {});
  }

  _docClick(e) {
    const pop = this._ctx.root && this._ctx.root.querySelector('.cm-gear-pop');
    if (!pop) { document.removeEventListener('click', this._onDocClick); return; }
    if (pop.contains(e.target)) return;
    if (e.target.closest && e.target.closest('.cm-gear')) return;
    this.close();
  }

  async _attach() {
    const open = this._open;
    open.attaching = true;
    this._redraw();
    try {
      const r = await this._ctx.api.pickChatAttachment();
      if (r && r.success && Array.isArray(r.files)) {
        this._ctx.attachments.add(r.files);
        this.close();
      }
    } catch (_) {} finally {
      open.attaching = false;
      if (this._open === open) this._redraw();
    }
  }

  _check(row) {
    const { api, state } = this._ctx;
    if (row.id === 'choices') {
      state.choicesEnabled = row.on;
      this._persistChoices();
    } else if (row.id === 'memory') {
      this._ctx.memory.set(row.on);
    } else if (row.id === 'browser') {
      state.tabPreviewEnabled = row.on;
      try { api.tabPreview.setEnabled(row.on); } catch (_) {}
    }
  }

  _persistChoices() {
    const { api, state } = this._ctx;
    if (state.activeId && api.conv && api.conv.setChoices) {
      try { api.conv.setChoices(state.activeId, state.choicesEnabled !== false); } catch (_) {}
    }
  }
}
