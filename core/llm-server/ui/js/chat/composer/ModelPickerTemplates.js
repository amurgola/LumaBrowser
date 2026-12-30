import ComposerTemplates from './ComposerTemplates.js';
import ChatIcons from '../ChatIcons.js';

export default class ModelPickerTemplates {
  static GROUP = '<div class="cm-model-group" role="presentation"><span class="cm-model-group-name" res-prop="label"></span>'
    + '<span class="cm-model-route" res-display="route" res-prop="route" res-style="routeTone || \'\'" res-attr="{ title: routeTip || null }"></span></div>';

  static HEAD = '<div class="cm-model-head" role="presentation" res-style="familyStart ? \'is-family-start\' : \'\'">'
    + '<span class="cm-model-family" res-prop="family"></span>'
    + '<span class="cm-size-badge" res-prop="line" res-display="line"></span></div>';

  static _option(classes, title, handler) {
    return `<div class="${classes}" role="option" res-style="(sel ? 'sel' : '') + (active ? ' is-active' : '')" `
      + `res-attr="{ id: optionId, title: ${title}, 'aria-selected': sel ? 'true' : 'false' }" `
      + `res-onclick="res.${handler}" res-onmousemove="res.point">`;
  }

  static IN_USE = '<span class="cm-inuse" res-display="sel">In use</span>';

  static EMPTY = '<div class="luma-select-menu-empty">No matches</div>';

  static PART = '<span class="cm-local-meta" res-prop="text"></span>';
  static PART_QUANT = '<span class="cm-quant-badge" res-prop="text"></span>';
  static PART_NAME = '<span class="cm-local-name" res-prop="text"></span>';
  static PART_ESTIMATED = '<span class="cm-local-meta cm-est-tag" res-prop="text"></span>';

  static PROFILE = ModelPickerTemplates._option('cm-model-opt cm-profile-opt', 'title', 'pickProfile')
    + '<span class="cm-profile-name" res-prop="name"></span><span class="cm-profile-tag">profile</span>'
    + ModelPickerTemplates.IN_USE
    + ComposerTemplates.TUNE_BUTTON + '</div>';

  static CONTEXT_CHIP = '<button type="button" res-style="cls" res-attr="{ title: tip }" res-onclick="res.pickContext">'
    + '<span class="cm-ctx-k" res-prop="label"></span><span class="cm-ctx-note" res-prop="note" res-display="note"></span></button>';

  static DETECT_BUTTON = '<button class="cm-detect-btn" type="button" res-display="canDetect" res-style="detecting ? \'is-working\' : \'\'" '
    + 'res-attr="{ title: detectTitle, \'aria-busy\': detecting ? \'true\' : \'false\' }" res-prop="detectLabel" res-onclick="res.detect"></button>';

  static LOCAL = '<div class="cm-local-block" role="presentation">'
    + ModelPickerTemplates._option('cm-model-opt cm-local-row', 'tip', 'pickLocal')
    + '<div class="cm-local-text" res-prop="parts" res-use="localPart" res-use-by="kind"></div>'
    + ModelPickerTemplates.IN_USE
    + ModelPickerTemplates.DETECT_BUTTON
    + '<button class="cm-ctx-toggle" type="button" res-display="hasContexts" res-onclick="res.toggleContexts" '
    + 'res-attr="{ title: ctxTitle, \'aria-expanded\': ctxOpen ? \'true\' : \'false\' }">'
    + `<span res-prop="ctxLabel"></span><span class="cm-caret">${ChatIcons.chevron}</span></button>`
    + ComposerTemplates.TUNE_BUTTON + '</div>'
    + '<div class="cm-detect-note" role="status" res-display="detectNote" res-prop="detectNote"></div>'
    + '<div class="cm-ctx-panel" res-display="ctxOpen" res-prop="contexts" res-use="contextChip"></div>'
    + '<div class="cm-profile-list" role="presentation" res-display="hasProfiles" res-prop="profiles" res-use="profileOption"></div>'
    + '</div>';

  static REMOTE = '<div style="display:contents" role="presentation">'
    + ModelPickerTemplates._option('cm-model-opt', 'null', 'pickRemote')
    + '<span class="cm-dot" res-style="ready ? \'ready\' : \'\'"></span><span class="cm-model-label" res-prop="label"></span>'
    + ModelPickerTemplates.IN_USE
    + ComposerTemplates.TUNE_BUTTON + '</div>'
    + '<div class="cm-profile-list" role="presentation" res-display="hasProfiles" res-prop="profiles" res-use="profileOption"></div>'
    + '</div>';

  static TEMPLATES = {
    pickerRow: ModelPickerTemplates.GROUP,
    'pickerRow:group': ModelPickerTemplates.GROUP,
    'pickerRow:head': ModelPickerTemplates.HEAD,
    'pickerRow:local': ModelPickerTemplates.LOCAL,
    'pickerRow:remote': ModelPickerTemplates.REMOTE,
    localPart: ModelPickerTemplates.PART,
    'localPart:quant': ModelPickerTemplates.PART_QUANT,
    'localPart:name': ModelPickerTemplates.PART_NAME,
    'localPart:estimated': ModelPickerTemplates.PART_ESTIMATED,
    profileOption: ModelPickerTemplates.PROFILE,
    contextChip: ModelPickerTemplates.CONTEXT_CHIP,
    pickerEmpty: ModelPickerTemplates.EMPTY,
  };
}
