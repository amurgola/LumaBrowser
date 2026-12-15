import DefaultsHelp from './DefaultsHelp.js';
import DefaultsOptions from './DefaultsOptions.js';
import DefaultsRows from './DefaultsRows.js';

export default class DefaultsCardRows {
  static top(rows, v) {
    const H = DefaultsHelp.HELP;
    const out = [rows.select({
      id: 'defaultModelSelect', label: 'Model', options: DefaultsOptions.modelOptions({ models: v.models }, v.fit),
      value: v.defaults.modelPath || '', disabled: v.models.length === 0,
    })];
    if (v.runsOn) out.push(DefaultsRows.line('runsOn', 'runsOn', { text: v.runsOn.text, missing: !!v.runsOn.missing }));
    out.push(rows.select({
      id: 'defaultContextSelect', label: 'Context length', options: DefaultsOptions.contextOptions(),
      value: Number(v.defaults.contextSize) ? String(Number(v.defaults.contextSize)) : '', help: H.context,
    }));
    if (!v.defaults.modelPath) out.push(DefaultsRows.line('note', 'needsModel', { text: 'Chat needs a default model. Pick one above.' }));
    return out;
  }

  static more(rows, v) {
    const H = DefaultsHelp.HELP;
    const d = v.defaults;
    const out = [rows.segmented({ id: 'defaultReasoningEffort', label: 'Thinking', choices: DefaultsOptions.EFFORT, value: DefaultsOptions.effortPosition(d), help: H.thinking })];
    if (v.prefs.gpuHeadroomBytes != null) {
      out.push(rows.segmented({ id: 'defaultGpuHeadroom', label: 'GPU headroom', choices: DefaultsOptions.GPU_HEADROOM, value: DefaultsOptions.headroomPosition(v.prefs.gpuHeadroomBytes), help: H.gpuHeadroom }));
    }
    if (v.prefs.approvalPolicy != null) {
      out.push(rows.segmented({ id: 'defaultToolApproval', label: 'Tool approval', choices: DefaultsOptions.APPROVAL, value: v.prefs.approvalPolicy, help: H.approval }));
    }
    if (d.modelPath) out.push(rows.tune({ id: 'defaultTune', label: 'This model only', tuneRef: DefaultsCardRows.tuneRef(d.modelPath), help: H.tune }));
    out.push(...DefaultsCardRows._helper(rows, v), ...v.writingHelp.rows(rows, H));
    out.push(DefaultsRows.grid('switches', DefaultsCardRows._switches(rows, v)));
    return out;
  }

  static tuneRef(modelPath) {
    return 'local::' + String(modelPath).replace(/\\/g, '/').split('/').pop().replace(/\.[^.]+$/, '');
  }

  static _helper(rows, v) {
    const H = DefaultsHelp.HELP;
    const helper = v.defaults.helperModel;
    if (!v.helperAvailable || !helper) return [];
    const out = [rows.toggle({ id: 'defaultHelperModel', label: 'Helper model', checked: !!helper.enabled, caption: 'Keep a second, smaller model loaded for bookkeeping calls', help: H.helperModel })];
    if (helper.enabled) {
      out.push(rows.select({ id: 'defaultHelperModelSelect', label: 'Helper model file', options: DefaultsOptions.modelOptions({ models: v.models }, v.fit), value: helper.modelPath || '', help: H.helperModelFile }));
      out.push(rows.select({ id: 'defaultHelperContext', label: 'Helper context', options: DefaultsOptions.contextOptions(), value: Number(helper.contextSize) ? String(Number(helper.contextSize)) : '', help: H.helperContext }));
    }
    return out;
  }

  static _switches(rows, v) {
    const H = DefaultsHelp.HELP;
    const d = v.defaults;
    const out = [];
    if (v.routerAvailable) out.push(rows.toggle({ id: 'defaultGroupRouter', label: 'Tool router', checked: !!d.groupRouter, caption: 'Pick the tools for each message with a small helper model', help: H.groupRouter }));
    if (v.routerAvailable && v.prefs.ramPinSupported()) out.push(rows.toggle({ id: 'defaultGroupRouterPin', label: 'Router RAM pin', checked: !!d.groupRouterPinRam, caption: 'Keep the tool router model locked in RAM', help: H.groupRouterPin }));
    out.push(rows.toggle({ id: 'defaultAutoUnload', label: 'Auto-unload', checked: v.prefs.autoUnloadMs > 0, caption: 'Stop the model after 15\u00a0minutes idle (frees VRAM)' }));
    if (v.prefs.vramWarning !== null) out.push(rows.toggle({ id: 'defaultVramWarning', label: 'Low VRAM warning', checked: v.prefs.vramWarning === true, caption: 'Show a banner when the model\'s GPU runs short of free VRAM', help: H.vramWarning }));
    if (v.prefs.unloadOnVramPressure !== null) out.push(rows.toggle({ id: 'defaultUnloadOnVramPressure', label: 'Unload on VRAM pressure', checked: v.prefs.unloadOnVramPressure === true, caption: 'Stop an idle model when its GPU stays critically short of free VRAM', help: H.vramPressure }));
    return out;
  }
}
