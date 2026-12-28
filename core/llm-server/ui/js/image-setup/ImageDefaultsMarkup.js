import ModelTreeOptions from '../models/ModelTreeOptions.js';
import UiParts from '../templates/UiParts.js';

export default class ImageDefaultsMarkup {
  static switchInput(id, prop, handler) {
    return `<span class="luma-switch"><input type="checkbox" id="${id}" res="${prop}" res-onchange="res.${handler}"/>`
      + '<span class="luma-switch-track"></span></span>';
  }

  static modelCell(cap, id, prop, titleAttr = '') {
    return `<label class="defaults-trio-cell"${titleAttr}><span class="defaults-trio-cap">${cap}</span>`
      + `<select id="${id}" res="${prop}" res-options="${prop}Options" res-onchange="res.${prop}Picked" `
      + `res-attr="{ disabled: ${prop}Options.length < 2 }"></select></label>`;
  }

  static MARKUP = '<div class="img-toggle-row"><label class="img-toggle">'
    + ImageDefaultsMarkup.switchInput('imgEnabled', 'enabled', 'toggleEnabled')
    + '<span class="img-toggle-label" res="enabledLabel"></span></label></div>'
    + '<div class="defaults-row"><label for="imgRuntimeSel">Runtime</label>'
    + '<select id="imgRuntimeSel" res="runtimeId" res-options="runtimeOptions" res-onchange="res.pickRuntime" '
    + 'res-attr="{ disabled: runtimeOptions.length < 2 }"></select></div>'
    + '<div class="defaults-row defaults-row--top"><label>Models</label><div class="defaults-trio">'
    + ImageDefaultsMarkup.modelCell('Generation', 'imgModelSel', 'modelId')
    + ImageDefaultsMarkup.modelCell('Edit', 'imgEditModelSel', 'editModelId', ' title="With none picked, edits use img2img on the generation model"')
    + ImageDefaultsMarkup.modelCell('Video', 'imgVideoModelSel', 'videoModelId')
    + '</div></div>'
    + '<details class="setup-fold" data-fold-key="image.more" res-attr="{ open: moreOpen }">'
    + '<summary><span class="setup-fold-title">More settings</span>'
    + '<span class="setup-fold-meta" res="moreChips" res-use="foldChip" res-container></span></summary>'
    + '<div class="setup-fold-body"><div class="defaults-opt-grid">'
    + '<div class="defaults-opt" res-display="pinSupported"><label class="defaults-opt-main" for="imgRamPin">'
    + ImageDefaultsMarkup.switchInput('imgRamPin', 'ramPin', 'toggleRamPin')
    + '<span class="defaults-opt-text"><span class="defaults-opt-name">RAM pin</span>'
    + '<span class="defaults-opt-cap">Keep the generation + edit models locked in RAM '
    + '<span id="imgRamPinHint" class="defaults-caption-hint" res="ramPinHint"></span></span></span></label>'
    + '<button id="imgRamPinFix" type="button" class="luma-btn luma-btn--sm" res="ramPinFixLabel" res-display="ramPinFixLabel" '
    + 'res-onclick="res.fixRamPin" res-attr="{ title: ramPinFixTitle || null }"></button></div>'
    + '<div class="defaults-opt"><label class="defaults-opt-main" for="imgAutoUnload">'
    + ImageDefaultsMarkup.switchInput('imgAutoUnload', 'autoUnload', 'toggleAutoUnload')
    + '<span class="defaults-opt-text"><span class="defaults-opt-name">Auto-unload</span>'
    + '<span class="defaults-opt-cap">Stop the image server after 15&nbsp;minutes of no generations (frees VRAM)</span>'
    + '</span></label></div>'
    + '</div></div></details>'
    + '<div class="img-action-row">'
    + UiParts.button({
      labelVar: 'stopLabel', on: 'stop', tone: 'danger', small: true, id: 'imgStopBtn', display: 'running',
      attrs: 'disabled: stopping',
    })
    + UiParts.button({
      labelVar: 'startLabel', on: 'start', tone: 'primary', small: true, id: 'imgStartBtn', display: '!running',
      attrs: 'disabled: !canStart || starting',
    }) + ' '
    + '<span class="fit-note bad" res="errorText" res-display="errorText"></span> '
    + '<span class="fit-note" res="hintText" res-display="hintText"></span>'
    + '</div>';

  static TEMPLATES = { foldChip: '<span class="fold-chip" res-prop=""></span>' };

  static pill(enabled, state, port) {
    const text = !enabled ? 'off'
      : state === 'ready' ? `ready · :${port}`
        : state === 'starting' ? 'starting…'
          : state === 'error' ? 'error'
            : 'stopped';
    const tone = !enabled || state === 'idle' ? 'muted'
      : state === 'ready' ? 'ok'
        : state === 'error' ? 'bad'
          : 'warn';
    return { text, tone };
  }

  static modelGroups(models) {
    return {
      gen: models.filter((m) => m.kind !== 'edit' && m.kind !== 'video'),
      edit: models.filter((m) => m.kind === 'edit' || (m.kind !== 'video' && m.supportsEdit)),
      video: models.filter((m) => m.kind === 'video'),
    };
  }

  static modelOptions(models, emptyChoice) {
    const groups = ModelTreeOptions.groups(models, ModelTreeOptions.FULL_NAMES).flatMap((group) => {
      const options = group.items.map(({ item, name }) => ({ value: item.id, label: name }));
      return group.heading === null ? options : [{ label: group.heading, options }];
    });
    return [{ value: '', label: models.length ? emptyChoice : 'Download one first' }, ...groups];
  }

  static runtimeOptions(runtimes) {
    return [{ value: '', label: runtimes.length ? 'Pick a runtime' : 'install a runtime first' }]
      .concat(runtimes.map((r) => ({ value: r.id, label: r.name })));
  }

  static state(v) {
    const defaults = v.defaults;
    const groups = ImageDefaultsMarkup.modelGroups(v.models);
    const pinSupported = !!(v.ramPinStatus && v.ramPinStatus.supported);
    const canStart = !!(defaults.runtimeId && defaults.modelId && v.enabled);
    const running = v.state === 'ready' || v.state === 'starting';
    return {
      enabled: v.enabled,
      enabledLabel: v.enabled ? 'Image server enabled' : 'Image server disabled',
      runtimeId: defaults.runtimeId || '',
      runtimeOptions: ImageDefaultsMarkup.runtimeOptions(v.installedRuntimes),
      modelId: defaults.modelId || '',
      modelIdOptions: ImageDefaultsMarkup.modelOptions(groups.gen, 'Pick a model'),
      editModelId: defaults.editModelId || '',
      editModelIdOptions: ImageDefaultsMarkup.modelOptions(groups.edit, 'None (img2img)'),
      videoModelId: defaults.videoModelId || '',
      videoModelIdOptions: ImageDefaultsMarkup.modelOptions(groups.video, 'None'),
      pinSupported,
      ramPin: !!defaults.pinModelRam,
      autoUnload: v.autoUnloadMs > 0,
      moreChips: [(defaults.pinModelRam && pinSupported) ? 'RAM pin' : '', v.autoUnloadMs > 0 ? 'Auto-unload' : ''].filter(Boolean),
      running,
      canStart,
      errorText: v.state === 'error' && v.server && v.server.lastError ? v.server.lastError : '',
      hintText: !canStart && !running ? ImageDefaultsMarkup._hint(v.enabled, defaults) : '',
    };
  }

  static _hint(enabled, defaults) {
    if (!enabled) return 'Enable the image server above.';
    if (!defaults.runtimeId) return 'Install + pick a runtime.';
    return 'Download + pick a model.';
  }
}
