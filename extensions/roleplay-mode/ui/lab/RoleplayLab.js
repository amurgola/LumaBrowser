import LabConsoleView from './LabConsoleView.js';
import LabDimensionsView from './LabDimensionsView.js';
import LabOverrides from './LabOverrides.js';
import LabSettings from './LabSettings.js';
import LabSteps from './LabSteps.js';
import LabStepsView from './LabStepsView.js';
import LabTextView from './LabTextView.js';
import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';

export default class RoleplayLab {
  static TAB = { id: 'roleplay-lab', label: 'Roleplay Lab' };

  static STYLESHEET_ID = 'rplab-styles';

  static STYLESHEET_URL = '/llm-ui/ext/roleplay-mode/ui/lab/RoleplayLab.css';

  static MARKUP = '<div id="rpLabRoot"><div class="adv-head"><div><h2 class="adv-title">Roleplay Lab</h2>'
    + '<p class="adv-sub">Run the real roleplay image pipeline for a seeded scenario, inspect each step’s prompt + params, '
    + 'tweak the variables, and regenerate from any step (LLM mocked; compositing only). Or run the scripted text '
    + 'playthrough to grade memory and prose with the real story model.</p></div>'
    + '<div class="rpl-head-btns">'
    + '<button class="adv-btn" id="rpLabRunText" res-onclick="res.runText" res-attr="{ disabled: running }">Text run</button>'
    + '<button class="adv-btn primary" id="rpLabRun" res-onclick="res.run" res-attr="{ disabled: running }">Run pipeline</button>'
    + '</div></div>'
    + '<section class="rpl-console" id="rpLabConsole" res-display="ready"></section>'
    + '<div class="rpl-ctrls" res-display="ready"><label class="rpl-ctrl">Emotion '
    + '<select id="rpLabEmotion" res="emotion" res-onchange="res.chooseEmotion">'
    + '<option value="neutral">neutral (no emotion step)</option><option value="happy">happy</option>'
    + '<option value="sad">sad</option><option value="angry">angry</option></select></label>'
    + '<span class="rpl-ctrl-hint">which emotion variant to render (figure always uses emotion + body)</span></div>'
    + '<div class="rpl-res" id="rpLabRes" res-display="ready"></div>'
    + '<div class="rpl-ctrls" res-display="ready">'
    + '<label class="rpl-ctrl"><input type="checkbox" id="rpLabTextMock" res="textMock"> mock side calls</label>'
    + '<label class="rpl-ctrl"><input type="checkbox" id="rpLabTextJudge" res="textJudge"> judge pass</label>'
    + '<label class="rpl-ctrl">turns <input type="number" id="rpLabTextTurns" min="1" max="10" res="textTurns"></label>'
    + '<span class="rpl-ctrl-hint">the text run drives the real narrator through a scripted playthrough and grades memory and prose</span></div>'
    + '<div class="rpl-status" id="rpLabStatus" res="status" res-display="ready"></div>'
    + '<section class="rpl-text" id="rpLabText" res-display="textShown"></section>'
    + '<div id="rpLabBody" res-style="bodyClass"><span res="bodyText"></span>'
    + '<div class="rpl-steps-host" res-display="!bodyText"></div></div></div>';

  static register(win) {
    const api = (win.llmDiagAPI && win.llmDiagAPI.rpLab) || null;
    const lab = new RoleplayLab(api, win.document);
    win.LumaSetupExt.registerTab({ id: RoleplayLab.TAB.id, label: RoleplayLab.TAB.label, mount: (pane) => lab.mount(pane) });
    return lab;
  }

  constructor(api, doc = document) {
    this._api = api;
    this._doc = doc;
    this._settings = new LabSettings();
    this._overrides = new LabOverrides();
    this._steps = new LabSteps();
    this._pane = null;
    this._opening = null;
    this._running = false;
    this._unsubscribe = null;
    this._view = null;
    this._console = null;
    this._dimensions = null;
    this._text = null;
    this._stepsView = null;
  }

  mount(pane) {
    if (this._pane === pane) return this._opening;
    this._pane = pane;
    this._addStylesheet();
    this._mountFrame(pane);
    if (!this._api) {
      this._view.set({ bodyClass: 'error', bodyText: 'Roleplay Lab API unavailable.' });
      this._opening = Promise.resolve();
    } else {
      this._mountParts(pane);
      this._opening = this._open();
    }
    return this._opening;
  }

  _addStylesheet() {
    if (this._doc.getElementById(RoleplayLab.STYLESHEET_ID)) return;
    const link = this._doc.createElement('link');
    link.id = RoleplayLab.STYLESHEET_ID;
    link.rel = 'stylesheet';
    link.href = RoleplayLab.STYLESHEET_URL;
    this._doc.head.appendChild(link);
  }

  _mountFrame(pane) {
    this._view = new ResonantView({
      markup: RoleplayLab.MARKUP,
      state: {
        ready: !!this._api, running: false, status: '', emotion: this._settings.emotion,
        textMock: false, textJudge: false, textTurns: 10, textShown: false,
        bodyClass: 'loading', bodyText: 'Press “Run pipeline” to start.',
      },
      handlers: {
        run: () => this._run(),
        runText: () => this._runText(),
        chooseEmotion: () => { this._settings.emotion = this._view.state.emotion; },
      },
    }).mount(pane);
  }

  _mountParts(pane) {
    this._dimensions = new LabDimensionsView(this._settings).mount(pane.querySelector('.rpl-res'));
    this._console = new LabConsoleView(this._settings, () => this._dimensions.refresh()).mount(pane.querySelector('.rpl-console'));
    this._text = new LabTextView().mount(pane.querySelector('.rpl-text'));
    this._stepsView = new LabStepsView(this._overrides, {
      regenerateStep: (stepKey) => this._regenerateStep(stepKey),
      regenerateFrom: (stepKey) => this._regenerateFrom(stepKey),
    }).mount(pane.querySelector('.rpl-steps-host'));
  }

  async _open() {
    await this._loadScenario();
    this._console.refresh();
    this._dimensions.refresh();
    this._view.set({ bodyClass: '', bodyText: '' });
    this._drawSteps();
  }

  async _loadScenario() {
    if (this._settings.scenario) return;
    try {
      const result = await this._api.getScenario();
      if (result && result.success) this._settings.useScenario(result.scenario, result.imageProfiles);
    } catch (_) {}
  }

  async _run() {
    if (this._running) return;
    this._steps.clear();
    this._start('Running the pipeline…');
    this._drawSteps();
    try {
      this._finishRun(await this._api.run({ overrides: this._overrides.all(), options: this._settings.runOptions() }));
    } catch (error) {
      this._setStatus('Run failed: ' + (error && error.message));
    } finally {
      this._stop();
    }
  }

  async _runText() {
    if (!this._api.runText || this._running) return;
    this._start('Text run: starting…');
    this._text.clear();
    try {
      const result = await this._api.runText({ options: this._textOptions() });
      if (result && (result.success || result.probe)) this._showTextResult(result);
      else this._setStatus('Text run failed: ' + ((result && result.error) || 'unknown'));
    } catch (error) {
      this._setStatus('Text run failed: ' + (error && error.message));
    } finally {
      this._stop();
    }
  }

  async _regenerateStep(stepKey) {
    if (this._running) return;
    this._start('Re-rolling “' + stepKey + '” (this step only)…');
    try {
      const result = await this._api.regenerateStep({ stepKey, overrides: this._overrides.all() });
      if (result && result.success) this._setStatus('Re-rolled “' + stepKey + '”. Run it again, or Regenerate from here to continue.');
      else this._setStatus('Failed: ' + ((result && result.error) || 'unknown'));
    } catch (error) {
      this._setStatus('Failed: ' + (error && error.message));
    } finally {
      this._stop();
    }
  }

  async _regenerateFrom(fromKey) {
    if (this._running) return;
    this._start('Regenerating from “' + fromKey + '”…');
    try {
      this._finishRun(await this._api.regenerateFrom({ fromKey, overrides: this._overrides.all(), options: this._settings.runOptions() }));
    } catch (error) {
      this._setStatus('Regenerate failed: ' + (error && error.message));
    } finally {
      this._stop();
    }
  }

  _start(status) {
    this._setRunning(true);
    this._setStatus(status);
    this._listen();
  }

  _stop() {
    this._setRunning(false);
  }

  _setRunning(running) {
    this._running = running;
    this._view.state.running = running;
    this._stepsView.setRunning(running);
  }

  _setStatus(text) {
    this._view.state.status = text || '';
  }

  _finishRun(result) {
    if (!(result && result.success)) { this._setStatus('Failed: ' + ((result && result.error) || 'unknown')); return; }
    this._settings.mergeScenario(result.scenario);
    this._steps.finish(result);
    this._setStatus('Done: ' + this._steps.steps.length + ' steps. Saved to ' + (result.outDir || '(scratch)') + '.');
    this._drawSteps();
  }

  _drawSteps() {
    this._stepsView.show(this._steps.steps, this._settings.scenario);
  }

  _textOptions() {
    const state = this._view.state;
    const turns = parseInt(state.textTurns, 10);
    return { mockSideCalls: !!state.textMock, judge: !!state.textJudge, turns: turns > 0 ? turns : undefined };
  }

  _showTextResult(result) {
    this._view.set({ textShown: true });
    this._text.showResult(result);
  }

  _listen() {
    if (typeof this._api.onEvent !== 'function') return;
    if (this._unsubscribe) { try { this._unsubscribe(); } catch (_) {} }
    this._unsubscribe = this._api.onEvent((event) => this._onEvent(event));
  }

  _onEvent(event) {
    if (!event) return;
    const step = LabSteps.fromEvent(event);
    if (step) { this._steps.upsert(step); this._drawSteps(); return; }
    const payload = event.payload || {};
    if (event.type === 'lab:text') this._onTextEvent(payload);
    else if (event.type === 'mode:image-fail') this._setStatus('Reaction image failed (see step errors).');
    else if ((event.type === 'status' || event.type === 'mode:progress') && !payload.done) this._setStatus(payload.label || payload.phase || '…');
  }

  _onTextEvent(payload) {
    if (payload.phase === 'turn') {
      this._setStatus('Text run: turn ' + payload.turn + ' of ' + payload.of + '…');
      this._view.set({ textShown: true }).flush();
      this._text.addTurn(payload);
    } else if (payload.phase === 'done') {
      this._setStatus(payload.error ? 'Text run failed: ' + payload.error : 'Text run finished.');
    }
  }
}
