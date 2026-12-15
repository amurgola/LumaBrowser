import UiParts from '../templates/UiParts.js';

export default class FieldTemplates {
  static LABEL = '<label class="luma-field-label" res-prop="label" res-attr="{ for: inputId, title: hint || null }"></label>';
  static HELP = '<div class="luma-field-help" res-prop="help" res-attr="{ hidden: !help }"></div>';
  static CONTROL_ATTRS = 'id: inputId, name: key, placeholder: placeholder || null';
  static COMMIT = ' res-onchange="res.fieldCommit"';
  static NESTED = '<div class="luma-fields" res-prop="fields" res-use="field" res-use-by="type"></div>';

  static ASSIST_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'
    + '<path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.13-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.13a.5.5 0 0 1 .96 0'
    + 'l1.58 6.13a2 2 0 0 0 1.44 1.44l6.13 1.58a.5.5 0 0 1 0 .96l-6.13 1.58a2 2 0 0 0-1.44 1.44l-1.58 6.13a.5.5 0 0 1-.96 0z"/>'
    + '<path d="M20 3v4M22 5h-4"/></svg>';
  static ASSIST_ICON = `<span class="cm-xassist-ico" aria-hidden="true">${FieldTemplates.ASSIST_SVG}</span>`;
  static STOP_ICON = '<svg viewBox="0 0 24 24" width="11" height="11" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2.5" fill="currentColor"/></svg>';
  static PLUS_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  static REMOVE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>';

  static ASSIST_RAIL = '<div class="cm-xassist-rail"><button type="button" class="cm-xassist" res-style="busy ? \'busy\' : \'\'" '
    + 'res-onclick="res.fieldAssist" res-attr="{ title: streaming ? \'Stop generating\' : assistTitle, disabled: busy }">'
    + `<span class="cm-xassist-ico" aria-hidden="true" res-display="!streaming">${FieldTemplates.ASSIST_SVG}</span>`
    + FieldTemplates.STOP_ICON.replace('<svg ', '<svg res-display="streaming" ')
    + '</button></div>';

  static TEXT = FieldTemplates._field(FieldTemplates.LABEL
    + `<input type="text" class="luma-field-input" spellcheck="false" res-prop="value"${FieldTemplates.COMMIT} res-attr="{ ${FieldTemplates.CONTROL_ATTRS} }">`);

  static SECRET = FieldTemplates._field(FieldTemplates.LABEL
    + `<input type="password" class="luma-field-input" autocomplete="off" res-prop="value"${FieldTemplates.COMMIT} res-attr="{ ${FieldTemplates.CONTROL_ATTRS} }">`);

  static NUMBER = FieldTemplates._field(FieldTemplates.LABEL
    + `<input type="number" class="luma-field-input" res-prop="value"${FieldTemplates.COMMIT} res-attr="{ ${FieldTemplates.CONTROL_ATTRS}, min: min, max: max, step: step }">`);

  static TEXTAREA = FieldTemplates._field(FieldTemplates.LABEL
    + `<textarea class="luma-field-textarea" res-prop="value"${FieldTemplates.COMMIT} res-attr="{ ${FieldTemplates.CONTROL_ATTRS}, rows: rows }"></textarea>`);

  static SELECT = FieldTemplates._field(FieldTemplates.LABEL
    + `<select class="luma-field-select" res-prop="value" res-options="options"${FieldTemplates.COMMIT} res-attr="{ id: inputId, name: key }"></select>`);

  static INTERVAL_CONTROL = '<div class="luma-interval" res-style="value === \'custom\' ? \'is-custom\' : \'\'" res-attr="{ id: item.controlId || null }">'
    + `<select class="luma-field-select" aria-label="Interval" res-prop="value" res-options="options"${FieldTemplates.COMMIT} res-attr="{ id: inputId, name: key }"></select>`
    + `<span class="luma-interval-custom"><input type="number" class="luma-field-input" min="1" step="1" aria-label="Custom interval in minutes" res-prop="minutes"${FieldTemplates.COMMIT} `
    + 'res-attr="{ id: item.controlId ? item.controlId + \'-custom\' : null }">'
    + '<span>min</span></span></div>';

  static INTERVAL = FieldTemplates._field(FieldTemplates.LABEL + FieldTemplates.INTERVAL_CONTROL);

  static BOOL = FieldTemplates._field('<label class="luma-field-label" res-attr="{ title: hint || null }">'
    + `<input type="checkbox" res-prop="value"${FieldTemplates.COMMIT} res-attr="{ id: inputId, name: key }"> <span res-prop="label"></span></label>`);

  static TOGGLE = FieldTemplates._field(UiParts.check('value', { labelProp: 'label', on: 'fieldCommit', attrs: 'id: inputId, name: key' }));

  static FOLDER = FieldTemplates._field(FieldTemplates.LABEL + '<div class="cm-xbrowse">'
    + `<input type="text" class="luma-field-input" spellcheck="false" res-prop="value"${FieldTemplates.COMMIT} res-attr="{ ${FieldTemplates.CONTROL_ATTRS} }">`
    + UiParts.button({ label: 'Browse…', on: 'fieldBrowse' }) + '</div>');

  static ASSIST = FieldTemplates._assist(`<input type="text" class="luma-field-input" spellcheck="false" res-prop="value"${FieldTemplates.COMMIT} `
    + `res-attr="{ ${FieldTemplates.CONTROL_ATTRS}, readonly: streaming }">`, '');

  static ASSIST_AREA = FieldTemplates._assist(`<textarea class="luma-field-textarea" rows="3" res-prop="value"${FieldTemplates.COMMIT} `
    + `res-attr="{ ${FieldTemplates.CONTROL_ATTRS}, readonly: streaming }"></textarea>`, ' cm-xassist-wrap--area');

  static BUTTON = FieldTemplates._root('luma-field', FieldTemplates.HELP
    + UiParts.button({ labelProp: 'label', on: 'fieldRun', attrs: 'disabled: busy' })
    + '<div class="cm-xbtn-status" res-prop="status"></div>');

  static GROUP = FieldTemplates._root('cm-xgroup', '<div class="cm-xgroup-title" res-prop="label"></div>' + FieldTemplates.NESTED);

  static SECTION = FieldTemplates._root('cm-xsection', '<button type="button" class="cm-xsection-title" res-onclick="res.fieldFold" '
    + 'res-attr="{ \'aria-expanded\': collapsed ? \'false\' : \'true\' }"><span class="cm-xsection-caret"></span><span res-prop="label"></span></button>'
    + FieldTemplates.HELP
    + '<div class="cm-xsection-body" res-prop="fields" res-use="field" res-use-by="type"></div>', "collapsed ? 'is-collapsed' : ''");

  static REPEATER = FieldTemplates._root('luma-field cm-xrep', FieldTemplates.LABEL + FieldTemplates.HELP
    + '<div class="cm-xrep-list" res-prop="items" res-use="repeaterItem"></div>'
    + '<div class="cm-xrep-actions">'
    + `<button type="button" class="cm-xrep-add" res-onclick="res.fieldAddItem">${FieldTemplates.PLUS_ICON}<span res-prop="addLabel"></span></button>`
    + '<button type="button" class="cm-xrep-add cm-xassist-add" res-display="canAssistAdd" res-style="busy ? \'busy\' : \'\'" '
    + `res-onclick="res.fieldAssistAdd" res-attr="{ title: assistTitle || null, disabled: busy }">${FieldTemplates.ASSIST_ICON}<span res-prop="assistAddLabel"></span></button>`
    + '</div><div class="cm-xassist-status" res-prop="status"></div>');

  static REPEATER_ITEM = '<div class="cm-xrep-item"><button type="button" class="cm-xrep-rm" res-onclick="res.fieldRemoveItem">Remove</button>'
    + '<div class="cm-xgroup-title" res-prop="title"></div>' + FieldTemplates.NESTED + '</div>';

  static _upload(onChange) {
    return UiParts.button({ label: 'Upload', on: 'fieldPickFile' })
      + `<input type="file" accept="image/*" hidden res-onchange="res.${onChange}">`;
  }

  static IMAGE = FieldTemplates._field(FieldTemplates.LABEL + FieldTemplates.HELP
    + '<div class="cm-ximg"><img class="cm-ximg-prev" res-attr="{ src: src || null }"><div class="cm-ximg-actions">'
    + FieldTemplates._upload('fieldUpload')
    + UiParts.button({ labelProp: 'generateLabel', on: 'fieldGenerate', attrs: 'disabled: busy, title: generateTitle || null' }).replace('<button ', '<button res-display="canGenerate" ')
    + '</div></div><div class="luma-form-err cm-ximg-err" res-prop="error" res-display="error"></div>', { help: false });

  static CHARART = FieldTemplates._field(FieldTemplates.LABEL + FieldTemplates.HELP
    + '<div class="cm-charart"><div class="cm-charart-base"><img class="cm-charart-img" res-attr="{ src: baseSrc || null }">'
    + '<div class="cm-ximg-actions">'
    + UiParts.button({ labelProp: 'faceLabel', on: 'fieldArtFace', attrs: 'disabled: faceBusy' })
    + FieldTemplates._upload('fieldArtUpload')
    + UiParts.button({ labelProp: 'variationsLabel', on: 'fieldArtVariations', tone: 'primary', attrs: 'disabled: variationsBusy' })
    + '</div></div><div res-prop="sections" res-use="charartSection"></div><div class="luma-form-err" res-prop="error"></div></div>', { help: false });

  static CHARART_SECTION = '<div class="cm-charart-sec"><div class="cm-charart-sec-head"><span class="cm-charart-sec-title" res-prop="title"></span></div>'
    + '<div class="cm-charart-lock" res-prop="lockText" res-display="locked"></div>'
    + '<div class="cm-charart-grid" res-prop="cells" res-use="charartCell" res-display="!locked && hasGrid"></div>'
    + UiParts.button({ labelProp: 'addLabel', on: 'fieldArtAdd' }).replace('<button ', '<button res-display="!locked && addLabel" ')
    + '</div>';

  static CHARART_CELL = '<div class="cm-charart-cell" res-attr="{ title: errorTitle || null }">'
    + `<button type="button" class="cm-charart-re cm-charart-del" title="Remove" res-display="deletable" res-onclick="res.fieldArtRemove">${FieldTemplates.REMOVE_ICON}</button>`
    + '<img class="cm-charart-thumb" res-style="tall ? \'tall\' : \'\'" res-attr="{ src: src || null }">'
    + '<div class="cm-charart-cap" res-prop="caption"></div>'
    + '<button type="button" class="cm-charart-re" res-prop="regenLabel" res-onclick="res.fieldArtRegen" res-attr="{ title: regenTitle, disabled: busy }"></button>'
    + '</div>';

  static TUNE_CONTROL_ATTRS = 'id: inputId, \'data-field\': key, placeholder: placeholder || null';
  static TUNE_EVENTS = ' res-oninput="res.fieldEdited" res-onchange="res.fieldCommit"';

  static TUNE = FieldTemplates._tuneRow(`<input type="text" class="cm-modal-input" spellcheck="false" res-prop="value"${FieldTemplates.TUNE_EVENTS} `
    + `res-attr="{ ${FieldTemplates.TUNE_CONTROL_ATTRS} }">`);

  static TUNE_NUMBER = FieldTemplates._tuneRow(`<input type="number" class="cm-modal-input" res-prop="value"${FieldTemplates.TUNE_EVENTS} `
    + `res-attr="{ ${FieldTemplates.TUNE_CONTROL_ATTRS}, min: min, max: max, step: step }">`);

  static TUNE_SELECT = FieldTemplates._tuneRow(`<select class="cm-modal-input" res-prop="value" res-options="options"${FieldTemplates.TUNE_EVENTS} `
    + 'res-attr="{ id: inputId, \'data-field\': key }"></select>');

  static TUNE_SECTION = '<div><div class="cm-tune-section" res-display="label"><b style="font-weight:inherit" res-prop="label"></b> '
    + '<span res-prop="help"></span></div><div class="cm-tune-rows" res-prop="fields" res-use="tune" res-use-by="type"></div>'
    + '<div class="cm-tune-source" res-prop="note" res-display="note"></div></div>';

  static TEMPLATES = {
    field: FieldTemplates.TEXT,
    'field:secret': FieldTemplates.SECRET,
    'field:number': FieldTemplates.NUMBER,
    'field:textarea': FieldTemplates.TEXTAREA,
    'field:select': FieldTemplates.SELECT,
    'field:interval': FieldTemplates.INTERVAL,
    intervalControl: FieldTemplates.INTERVAL_CONTROL,
    'field:bool': FieldTemplates.BOOL,
    'field:toggle': FieldTemplates.TOGGLE,
    'field:folder': FieldTemplates.FOLDER,
    'field:assist': FieldTemplates.ASSIST,
    'field:assist-area': FieldTemplates.ASSIST_AREA,
    'field:button': FieldTemplates.BUTTON,
    'field:group': FieldTemplates.GROUP,
    'field:section': FieldTemplates.SECTION,
    'field:repeater': FieldTemplates.REPEATER,
    repeaterItem: FieldTemplates.REPEATER_ITEM,
    'field:image': FieldTemplates.IMAGE,
    'field:charart': FieldTemplates.CHARART,
    charartSection: FieldTemplates.CHARART_SECTION,
    charartCell: FieldTemplates.CHARART_CELL,
    tune: FieldTemplates.TUNE,
    'tune:number': FieldTemplates.TUNE_NUMBER,
    'tune:select': FieldTemplates.TUNE_SELECT,
    'tune:section': FieldTemplates.TUNE_SECTION,
  };

  static ASSIST_PROPS = { busy: false, streaming: false, status: '', assistTitle: 'Create with AI' };

  static ROW_PROPS = {
    textarea: { rows: 3 },
    assist: FieldTemplates.ASSIST_PROPS,
    'assist-area': FieldTemplates.ASSIST_PROPS,
    button: { busy: false, status: '' },
    interval: { minutes: 10 },
    group: { fields: [] },
    section: { fields: [], collapsed: false, note: '' },
    repeater: { items: [], addLabel: 'Add item', assistAddLabel: '', assistTitle: '', canAssistAdd: false, busy: false, status: '' },
    image: { src: '', canGenerate: true, generateLabel: 'Generate', generateTitle: '', busy: false, error: '' },
    charart: {
      baseSrc: '', faceLabel: 'Generate face', faceBusy: false, variationsLabel: 'Generate variations', variationsBusy: false,
      sections: [], error: '',
    },
  };

  static FAMILY_PROPS = { tune: { suffix: '', outlined: false } };

  static _field(controlHtml, { help = true } = {}) {
    return FieldTemplates._root('luma-field', controlHtml + (help ? FieldTemplates.HELP : ''));
  }

  static _root(className, innerHtml, extraClassExpression) {
    const classes = extraClassExpression ? `(${extraClassExpression}) + ' ' + classes` : 'classes';
    return `<div class="${className}" res-style="${classes}" res-display="!hidden" res-attr="{ 'data-field': key }">${innerHtml}</div>`;
  }

  static _assist(controlHtml, wrapClass) {
    return FieldTemplates._field(FieldTemplates.LABEL
      + `<div class="cm-xassist-wrap${wrapClass}" res-style="streaming ? 'streaming' : ''">${controlHtml}${FieldTemplates.ASSIST_RAIL}</div>`
      + '<div class="cm-xassist-status" res-prop="status"></div>');
  }

  static _tuneRow(controlHtml) {
    return '<div class="cm-tune-row" res-style="(String(value ?? \'\').trim() !== \'\' ? \'set \' : \'\') + (outlined ? \'cm-setting-hl\' : \'\')" '
      + `res-attr="{ title: hint || null }"><label class="cm-tune-label" res-prop="label" res-attr="{ for: inputId }"></label>${controlHtml}`
      + '<span class="cm-tune-suffix" res-prop="suffix" res-display="suffix"></span></div>';
  }
}
