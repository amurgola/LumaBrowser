import UiParts from '../../templates/UiParts.js';

export default class DefaultsTemplates {
  static HELP_BUTTON = '<button type="button" class="defaults-help-btn" title="What does this do?" res-display="help" '
    + 'res-onclick="res.settingHelp" res-attr="{ \'data-help-for\': id, \'aria-expanded\': helpOpen ? \'true\' : \'false\', \'aria-controls\': id + \'Help\' }">?</button>';
  static SPACER = '<span class="defaults-help-spacer" res-display="!help"></span>';
  static HELP = '<div class="defaults-help" res-prop="help" res-html res-display="help && helpOpen" res-attr="{ id: id + \'Help\' }"></div>';
  static ROW_END = DefaultsTemplates.HELP_BUTTON + DefaultsTemplates.SPACER + DefaultsTemplates.HELP + '</div>';

  static SELECT = '<div class="defaults-row"><label res-prop="label" res-attr="{ for: id }"></label>'
    + '<select res-prop="value" res-options="options" res-onchange="res.settingChange" '
    + 'res-attr="{ id: id, disabled: disabled, \'data-format-framework\': item.formatId || null }"></select>'
    + DefaultsTemplates.ROW_END;

  static SEGMENTED = '<div class="defaults-row"><label res-prop="label"></label><div class="defaults-seg-slot">'
    + '<div class="luma-segmented defaults-seg" role="radiogroup" res-prop="choices" res-use="settingChoice" res-attr="{ \'data-seg-for\': id }"></div>'
    + '<input type="hidden" res-attr="{ id: id, value: value, \'data-fw-option\': fwOption || null, \'data-fw-value\': fwValue || null }"></div>'
    + DefaultsTemplates.ROW_END;

  static CHOICE = '<button type="button" role="radio" res-prop="label" res-onclick="res.settingPick" res-style="active ? \'active\' : \'\'" '
    + 'res-attr="{ \'aria-checked\': active ? \'true\' : \'false\', \'data-seg-value\': value, title: title || null }"></button>';

  static TOGGLE = '<div class="defaults-opt"><label class="defaults-opt-main" res-attr="{ for: id }"><span class="luma-switch">'
    + '<input type="checkbox" res-prop="checked" res-onchange="res.settingChange" '
    + 'res-attr="{ id: id, \'data-fw-option\': fwOption || null, \'data-fw-value\': fwValue || null }"><span class="luma-switch-track"></span></span>'
    + '<span class="defaults-opt-text"><span class="defaults-opt-name" res-prop="label"></span><span class="defaults-opt-cap">'
    + '<span res-prop="caption"></span><span class="fw-option-note" res-prop="note" res-display="note" res-style="noteWarn ? \'is-warn\' : \'\'"></span> '
    + '<span class="defaults-caption-hint" res-prop="hint"></span></span></span></label>'
    + UiParts.button({ labelProp: 'actionLabel', on: 'settingAction', small: true, display: 'actionLabel', attrs: "title: actionTitle || null, disabled: actionBusy, 'data-hint-action': id" })
    + DefaultsTemplates.HELP_BUTTON + DefaultsTemplates.HELP + '</div>';

  static TUNE = '<div class="defaults-row"><label res-prop="label"></label>'
    + UiParts.button({ label: 'Tune this model…', on: 'settingTune', small: true, attrs: "'data-tune-model': tuneRef" })
    + DefaultsTemplates.ROW_END;

  static RUNS_ON = '<div class="defaults-runs-on" id="defaultsRunsOn" res-prop="text" res-style="missing ? \'is-missing\' : \'\'"></div>';

  static NOTE = '<div class="models-default-note" style="margin-top:10px;" res-prop="text"></div>';

  static CAPTION = '<div class="fw-option-caption"><span res-prop="caption"></span>'
    + '<span class="fw-option-note" res-prop="note" res-display="note" res-style="noteWarn ? \'is-warn\' : \'\'"></span></div>';

  static GRID = '<div class="defaults-opt-grid" res-prop="switches" res-use="setting" res-use-by="kind"></div>';

  static FOLD_CHIP = '<span class="fold-chip" res-prop=""></span>';

  static TEMPLATES = {
    setting: DefaultsTemplates.SELECT,
    'setting:select': DefaultsTemplates.SELECT,
    'setting:segmented': DefaultsTemplates.SEGMENTED,
    'setting:toggle': DefaultsTemplates.TOGGLE,
    'setting:tune': DefaultsTemplates.TUNE,
    'setting:runsOn': DefaultsTemplates.RUNS_ON,
    'setting:note': DefaultsTemplates.NOTE,
    'setting:caption': DefaultsTemplates.CAPTION,
    'setting:grid': DefaultsTemplates.GRID,
    settingChoice: DefaultsTemplates.CHOICE,
    foldChip: DefaultsTemplates.FOLD_CHIP,
  };
}
