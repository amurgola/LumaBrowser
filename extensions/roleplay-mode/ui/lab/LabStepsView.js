import LabOverrides from './LabOverrides.js';
import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';

export default class LabStepsView {
  static MARKUP = '<div class="rpl-scn" res="castText" res-display="castText"></div>'
    + '<div class="rpl-status" res="emptyText" res-display="empty"></div>'
    + '<div class="rpl-step-list" res="steps" res-use="labStep" res-use-by="kind" res-container></div>';

  static HEAD = '<div class="rpl-step-head"><span class="rpl-step-title"><span class="seq" res-prop="seqText"></span>'
    + '<span res-prop="name"></span><span class="replay" res-display="replayText" res-prop="replayText"></span></span></div>';

  static IMAGE = '<div class="rpl-img"><img alt="" res-display="src" res-attr="{ src: src || null }">'
    + '<div class="noimg" res-display="!src" res-prop="noImageText"></div></div>';

  static CARD_OPEN = '<div class="rpl-step" res-attr="{ \'data-key\': key }">';

  static TUNABLE = LabStepsView.CARD_OPEN + LabStepsView.HEAD + '<div class="rpl-row">' + LabStepsView.IMAGE
    + '<div class="rpl-side"><div class="rpl-meta" res-prop="metaText"></div>'
    + '<div class="rpl-inputs" res-display="hasThumbs"><span class="rpl-inputs-label">inputs →</span>'
    + '<span class="rpl-thumbs" res-prop="thumbs" res-use="labThumb"></span></div>'
    + '<textarea class="rpl-prompt" title="Prompt (editable); your edit applies on Regenerate" res-prop="prompt" '
    + 'res-oninput="res.editPrompt" res-style="promptChanged ? \'changed\' : \'\'"></textarea>'
    + '<div class="rpl-params" res-prop="params" res-use="labParam" res-use-by="type"></div>'
    + '<div class="rpl-step-actions">'
    + '<button class="adv-btn sm" title="Re-run ONLY this step with your edits; repeatable, the flow does not continue" '
    + 'res-onclick="res.regenerateStep" res-attr="{ disabled: running }">Regenerate ↻</button>'
    + '<button class="adv-btn sm" title="Re-run this step and everything after it" '
    + 'res-onclick="res.regenerateFrom" res-attr="{ disabled: running }">Regenerate from here ⇣</button>'
    + '</div></div></div></div>';

  static PREVIEW = LabStepsView.CARD_OPEN + LabStepsView.HEAD + '<div class="rpl-row">' + LabStepsView.IMAGE
    + '<div class="rpl-side"><div class="rpl-meta">compositor output (not a model call); tune the figure/harmonize steps above to change it</div></div>'
    + '</div></div>';

  static COMPARISON = LabStepsView.CARD_OPEN + LabStepsView.HEAD
    + '<div class="rpl-compare" res-prop="panes" res-use="labPane"></div></div>';

  static PANE = '<figure><figcaption res-prop="title"></figcaption>'
    + '<img res-display="src" res-attr="{ src: src || null, alt: title }">'
    + '<div class="noimg" res-display="!src">No image produced</div></figure>';

  static THUMB = '<span class="rpl-thumb" res-attr="{ title: label }"><img alt="" res-attr="{ src: src }"><span res-prop="label"></span></span>';

  static PARAM_NUMBER = '<label class="rpl-field" res-style="changed ? \'changed\' : \'\'"><span res-prop="key"></span>'
    + '<input type="number" res-prop="value" res-onchange="res.setParam" '
    + 'res-attr="{ \'data-k\': key, min: min, max: max, step: step }"></label>';

  static PARAM_SELECT = '<label class="rpl-field" res-style="changed ? \'changed\' : \'\'"><span res-prop="key"></span>'
    + '<select res-prop="value" res-options="options" res-onchange="res.setParam" res-attr="{ \'data-k\': key }"></select></label>';

  constructor(overrides, actions) {
    this._overrides = overrides;
    this._actions = actions;
    this._view = new ResonantView({
      markup: LabStepsView.MARKUP,
      templates: {
        labStep: LabStepsView.TUNABLE,
        'labStep:preview': LabStepsView.PREVIEW,
        'labStep:comparison': LabStepsView.COMPARISON,
        labPane: LabStepsView.PANE,
        labThumb: LabStepsView.THUMB,
        labParam: LabStepsView.PARAM_NUMBER,
        'labParam:select': LabStepsView.PARAM_SELECT,
      },
      state: { castText: '', running: false, empty: true, emptyText: 'No steps yet.', steps: [] },
      handlers: {
        editPrompt: (row) => this._editPrompt(row),
        setParam: (param) => this._setParam(param),
        regenerateStep: (row) => this._actions.regenerateStep(row.key),
        regenerateFrom: (row) => this._actions.regenerateFrom(row.key),
      },
    });
  }

  mount(host) {
    this._view.mount(host);
    return this;
  }

  show(steps, scenario) {
    this._view.set({ castText: LabStepsView.castText(scenario), empty: !steps.length, steps: steps.map((step) => this._row(step)) });
    return this;
  }

  setRunning(running) {
    this._view.set({ running, emptyText: running ? 'Running…' : 'No steps yet.' });
  }

  settled() {
    return this._view.settled();
  }

  static castText(scenario) {
    if (!scenario) return '';
    const names = (list) => (list || []).map((entry) => entry.name).filter(Boolean).join(', ') || '-';
    return 'Cast: ' + names(scenario.characters) + '  ·  Scenes: ' + names(scenario.scenes);
  }

  static dataUrl(image) {
    return image && image.b64 ? 'data:' + (image.mime || 'image/png') + ';base64,' + image.b64 : '';
  }

  _editPrompt(row) {
    this._overrides.setPrompt(row.key, row.prompt, row.basePrompt);
    row.promptChanged = this._overrides.has(row.key, 'prompt');
  }

  _setParam(param) {
    const definition = LabOverrides.PARAMS.find((entry) => entry.key === param.key);
    param.value = this._overrides.setParam(param.stepKey, definition, param.value);
    param.changed = this._overrides.has(param.stepKey, param.key);
  }

  _row(step) {
    const params = step.params || {};
    const inputs = step.inputs || {};
    const thumbs = LabStepsView._thumbs(inputs);
    const prompt = this._overrides.value(step.key, 'prompt');
    const src = LabStepsView.dataUrl(step);
    return {
      key: step.key,
      kind: step.comparison ? 'comparison' : (step.preview ? 'preview' : 'tunable'),
      seqText: (step.seq == null ? '' : step.seq) + '.',
      name: String(step.key),
      replayText: step.replayed ? 'replayed (frozen)' : '',
      src,
      noImageText: src ? '' : (step.file ? 'image on disk: ' + step.file : 'no image'),
      metaText: (params.modelRef || '?') + (params.slot ? ' · slot ' + params.slot : '')
        + (params.width && params.height ? ' · ' + params.width + '×' + params.height : ''),
      thumbs,
      hasThumbs: thumbs.length > 0,
      basePrompt: params.prompt || '',
      prompt: prompt != null ? prompt : (params.prompt || ''),
      promptChanged: prompt != null,
      params: LabOverrides.PARAMS.map((definition) => this._paramRow(step.key, definition, params[definition.key])),
      panes: step.comparison ? [
        { key: 'composite', title: 'Keyed figure → CPU composite', src: LabStepsView.dataUrl(step.composite) },
        { key: 'integrated', title: 'Background + character → integrated Qwen edit', src: LabStepsView.dataUrl(step.integrated) },
      ] : [],
    };
  }

  _paramRow(stepKey, definition, stepValue) {
    const changed = this._overrides.has(stepKey, definition.key);
    const current = changed ? this._overrides.value(stepKey, definition.key) : stepValue;
    const row = { key: definition.key, stepKey, type: definition.type, changed };
    if (definition.type === 'select') {
      const value = String(current || '');
      row.value = definition.options.includes(value) ? value : '';
      row.options = definition.options.map((option) => ({ value: option, label: option || '(default)' }));
    } else {
      row.value = current != null && current !== '' ? current : '';
      Object.assign(row, { min: definition.min, max: definition.max, step: definition.step });
    }
    return row;
  }

  static _thumbs(inputs) {
    const thumbs = [];
    if (inputs.initImage) thumbs.push({ key: 'init', label: 'init', src: 'data:image/png;base64,' + inputs.initImage });
    const refs = Array.isArray(inputs.refImages) ? inputs.refImages : [];
    refs.forEach((ref, index) => thumbs.push({ key: 'ref' + index, label: 'ref ' + (index + 1), src: 'data:image/png;base64,' + ref }));
    return thumbs;
  }
}
